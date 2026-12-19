import re
import time
from typing import Any

from django.contrib.auth import get_user_model
from django.db import transaction
from django.utils import timezone

from common.cache import invalidate_workspace_cache, workspace_lock
from reviews import ai_client
from reviews.models import (
    DuplicateCandidate,
    EvidenceSource,
    FindingState,
    PlanActionOverride,
    QuestionTurn,
    RecordEntry,
    ReviewWorkspace,
    RevisionEvent,
)
from reviews.seed_data import EDGE_CASE_PACK, SEEDS
from reviews.selectors import serialize_workspace_uncached
from reviews.synthesis import answer_question, build_coverage, build_plan_actions, build_shareable_story, synthesize_findings


def _now_label() -> str:
    return timezone.localtime().strftime("%I:%M %p").lstrip("0")


def _seed_single_workspace(seed: dict[str, Any], reset_existing: bool = False) -> bool:
    slug = seed["slug"]
    existing = ReviewWorkspace.objects.filter(slug=slug).first()
    if existing and not reset_existing:
        return False

    if existing and reset_existing:
        existing.delete()

    ws = ReviewWorkspace.objects.create(
        slug=slug,
        fixture_key=seed["fixture_key"],
        title=seed["title"],
        scope=seed["scope"],
        review_year=seed["review_year"],
        active_topic=seed["active_topic"],
        active_period=seed["active_period"],
        last_thought_steps=[
            f"Indexed {len(seed['sources'])} source(s) for {seed['review_year']}",
            "Synthesized citation-backed findings",
            "Compiled privacy-safe shareable story boundary",
        ],
    )

    src_map: dict[str, EvidenceSource] = {}
    for s in seed["sources"]:
        obj = EvidenceSource.objects.create(
            workspace=ws,
            source_key=s["source_key"],
            filename=s["filename"],
            kind=s["kind"],
            status=s["status"],
            status_note=s.get("status_note", ""),
            is_private=s.get("is_private", False),
            is_user_context=s.get("is_user_context", False),
            contributor=s.get("contributor", ""),
        )
        src_map[s["source_key"]] = obj

    for e in seed["entries"]:
        RecordEntry.objects.create(
            workspace=ws,
            source=src_map[e["source_key"]],
            entry_key=e["entry_key"],
            date=e.get("date"),
            year=e.get("year"),
            month_index=e.get("month_index"),
            summary=e["summary"],
            raw_excerpt=e["raw_excerpt"],
            locator=e["locator"],
            contributor=e.get("contributor", ""),
            is_private=e.get("is_private", False),
            is_user_context=e.get("is_user_context", False),
            duplicate_group_id=e.get("duplicate_group_id", ""),
            metrics=e.get("metrics", {}),
        )

    for d in seed["duplicates"]:
        DuplicateCandidate.objects.create(
            workspace=ws,
            dup_key=d["dup_key"],
            entry_key_a=d["entry_key_a"],
            entry_key_b=d["entry_key_b"],
            title=d["title"],
            similarity_reason=d["similarity_reason"],
            resolution=d["resolution"],
        )

    invalidate_workspace_cache(slug)
    return True


def ensure_demo_user() -> None:
    """Idempotently ensure the seeded ALMANAK demo curator account exists."""
    User = get_user_model()
    user, created = User.objects.get_or_create(
        username="curator",
        defaults={
            "email": "curator@almanak.local",
            "first_name": "Archival Curator",
        },
    )
    if created or not user.has_usable_password():
        user.set_password("almanak2025")
        user.save(update_fields=["password"])


@transaction.atomic
def ensure_seeded_workspaces() -> int:
    ensure_demo_user()
    created = 0
    for seed in SEEDS.values():
        if _seed_single_workspace(seed, reset_existing=False):
            created += 1
    return created


@transaction.atomic
def reset_workspace(slug: str) -> dict[str, Any]:
    seed = SEEDS.get(slug) or SEEDS["individual-2025"]
    with workspace_lock(slug):
        _seed_single_workspace(seed, reset_existing=True)
        ws = ReviewWorkspace.objects.get(slug=seed["slug"])
        return serialize_workspace_uncached(ws)


@transaction.atomic
def ingest_note_or_file(slug: str, filename: str, content: str, is_private: bool = False) -> dict[str, Any]:
    with workspace_lock(slug):
        ws = ReviewWorkspace.objects.select_for_update().get(slug=slug)
        stamp = int(time.time() * 1000)
        is_corrupt = filename.lower().endswith(".corrupt") or "\x00" in content or not content.strip()
        src_key = f"src-{stamp}"

        if is_corrupt:
            EvidenceSource.objects.create(
                workspace=ws,
                source_key=src_key,
                filename=filename,
                kind="activity_csv",
                status="unreadable",
                status_note="Unreadable or empty file payload — excluded safely without blocking valid records.",
                is_private=False,
            )
            ws.last_thought_steps = [
                f'Detected unreadable input "{filename}"',
                "Kept existing usable records intact",
            ]
            ws.save(update_fields=["last_thought_steps", "updated_at"])
        else:
            date_match = re.search(r"(20\d{2})-(\d{2})-(\d{2})", content)
            parsed_year = int(date_match.group(1)) if date_match else ws.review_year
            parsed_month = max(0, min(11, int(date_match.group(2)) - 1)) if date_match else None
            parsed_date = date_match.group(0) if date_match else None

            src = EvidenceSource.objects.create(
                workspace=ws,
                source_key=src_key,
                filename=filename,
                kind="journal",
                status="parsed",
                is_private=bool(is_private),
            )
            RecordEntry.objects.create(
                workspace=ws,
                source=src,
                entry_key=f"ent-{stamp}",
                date=parsed_date,
                year=parsed_year,
                month_index=parsed_month,
                summary=content.strip()[:72],
                raw_excerpt=content.strip(),
                locator=f"{filename}#L1",
                is_private=bool(is_private),
            )
            ws.revision_version += 1
            ws.last_thought_steps = [
                f'Parsed "{filename}"',
                "Recalculated coverage, findings & privacy boundary",
            ]
            ws.save(update_fields=["revision_version", "last_thought_steps", "updated_at"])

        invalidate_workspace_cache(slug)
        return serialize_workspace_uncached(ws)


@transaction.atomic
def load_edge_case_pack(slug: str) -> dict[str, Any]:
    with workspace_lock(slug):
        ws = ReviewWorkspace.objects.select_for_update().get(slug=slug)
        src_map = {s.source_key: s for s in ws.sources.all()}
        for s in EDGE_CASE_PACK["sources"]:
            if s["source_key"] not in src_map:
                src_map[s["source_key"]] = EvidenceSource.objects.create(
                    workspace=ws,
                    source_key=s["source_key"],
                    filename=s["filename"],
                    kind=s["kind"],
                    status=s["status"],
                    status_note=s.get("status_note", ""),
                    is_private=s.get("is_private", False),
                )

        existing_entries = set(ws.entries.values_list("entry_key", flat=True))
        for e in EDGE_CASE_PACK["entries"]:
            if e["entry_key"] not in existing_entries:
                RecordEntry.objects.create(
                    workspace=ws,
                    source=src_map[e["source_key"]],
                    entry_key=e["entry_key"],
                    date=e.get("date"),
                    year=e.get("year"),
                    month_index=e.get("month_index"),
                    summary=e["summary"],
                    raw_excerpt=e["raw_excerpt"],
                    locator=e["locator"],
                    duplicate_group_id=e.get("duplicate_group_id", ""),
                    metrics=e.get("metrics", {}),
                )

        existing_dups = set(ws.duplicates.values_list("dup_key", flat=True))
        for d in EDGE_CASE_PACK["duplicates"]:
            if d["dup_key"] not in existing_dups:
                DuplicateCandidate.objects.create(
                    workspace=ws,
                    dup_key=d["dup_key"],
                    entry_key_a=d["entry_key_a"],
                    entry_key_b=d["entry_key_b"],
                    title=d["title"],
                    similarity_reason=d["similarity_reason"],
                    resolution=d["resolution"],
                )

        ws.last_thought_steps = [
            "Loaded R1–R4 Edge-Case Pack (duplicate Apr–Jun notes, corrupt file, undated reflection)",
            "Isolated unreadable file and flagged possible duplicate for resolution",
        ]
        ws.save(update_fields=["last_thought_steps", "updated_at"])
        invalidate_workspace_cache(slug)
        return serialize_workspace_uncached(ws)


@transaction.atomic
def resolve_duplicate(slug: str, dup_key: str, resolution: str) -> dict[str, Any]:
    with workspace_lock(slug):
        ws = ReviewWorkspace.objects.select_for_update().get(slug=slug)
        dup = DuplicateCandidate.objects.get(workspace=ws, dup_key=dup_key)
        dup.resolution = resolution
        dup.save(update_fields=["resolution"])
        ws.last_thought_steps = [
            f'Duplicate {dup_key} marked "{resolution}"',
            "Recalculated monthly totals without double-counting",
        ]
        ws.save(update_fields=["last_thought_steps", "updated_at"])
        invalidate_workspace_cache(slug)
        return serialize_workspace_uncached(ws)


@transaction.atomic
def toggle_source_privacy(slug: str, source_key: str) -> dict[str, Any]:
    with workspace_lock(slug):
        ws = ReviewWorkspace.objects.select_for_update().get(slug=slug)
        src = EvidenceSource.objects.get(workspace=ws, source_key=source_key)
        src.is_private = not src.is_private
        src.save(update_fields=["is_private"])
        RecordEntry.objects.filter(workspace=ws, source=src).update(is_private=src.is_private)

        ws.revision_version += 1
        ws.ai_story_override = {}
        ws.last_thought_steps = [
            f'Marked "{src.filename}" {"PRIVATE" if src.is_private else "SHAREABLE"}',
            "Recalculated shareable story & omitted private-derived disclosures",
        ]
        ws.save(update_fields=["revision_version", "ai_story_override", "last_thought_steps", "updated_at"])
        invalidate_workspace_cache(slug)
        return serialize_workspace_uncached(ws)


@transaction.atomic
def toggle_privacy_mode(slug: str, strict_mode: bool) -> dict[str, Any]:
    with workspace_lock(slug):
        ws = ReviewWorkspace.objects.select_for_update().get(slug=slug)
        ws.strict_privacy_redaction = bool(strict_mode)
        ws.save(update_fields=["strict_privacy_redaction", "updated_at"])
        invalidate_workspace_cache(slug)
        return serialize_workspace_uncached(ws)


def _apply_leave_revision_unlocked(ws: ReviewWorkspace, leave_days: int, note: str = "") -> ReviewWorkspace:
    clamped = max(0, min(20, int(leave_days)))
    oct_work = max(1, 20 - clamped)
    oct_rate = f"{10 / oct_work:.1f}"

    ws.october_leave_days = clamped
    ws.revision_version += 1

    existing_src = EvidenceSource.objects.filter(workspace=ws, source_key="src-user-leave").first()
    if clamped > 0:
        if not existing_src:
            existing_src = EvidenceSource.objects.create(
                workspace=ws,
                source_key="src-user-leave",
                filename="user-context-leave.note",
                kind="user_context",
                status="parsed",
                is_private=False,
                is_user_context=True,
            )
        RecordEntry.objects.update_or_create(
            workspace=ws,
            entry_key="ent-user-leave",
            defaults={
                "source": existing_src,
                "date": "2025-10-15",
                "year": 2025,
                "month_index": 9,
                "summary": f"User-supplied context: {clamped} October weekdays were leave days",
                "raw_excerpt": note or f"{clamped} October weekdays were leave days with no work.",
                "locator": "user-context#oct-leave",
                "is_private": existing_src.is_private,
                "is_user_context": True,
                "metrics": {"leaveDays": clamped},
            },
        )
    else:
        RecordEntry.objects.filter(workspace=ws, entry_key="ent-user-leave").delete()
        if existing_src:
            existing_src.delete()

    RevisionEvent.objects.create(
        workspace=ws,
        label=f"Applied {clamped} October leave days -> {oct_rate} tasks/working day",
        user_context=note or f"{clamped} October weekdays were leave days with no work.",
        affected_regions=["r-evidence-timeline", "r-findings-bento", "r-plan-measures", "r-vault-shutter-hero"],
        timestamp_label=_now_label(),
    )
    ws.last_thought_steps = [
        f"Recorded user context: {clamped} October leave days",
        f"Recalculated active working-day pace: 10 ÷ {oct_work} = {oct_rate}/day (monthly totals 20 & 10 preserved)",
        "Propagated revision to Findings, Timeline, Next-Year Plan & Story",
    ]
    ws.save(update_fields=["october_leave_days", "revision_version", "last_thought_steps", "updated_at"])
    return ws


@transaction.atomic
def apply_leave_revision(slug: str, leave_days: int, note: str = "") -> dict[str, Any]:
    with workspace_lock(slug):
        ws = ReviewWorkspace.objects.select_for_update().get(slug=slug)
        _apply_leave_revision_unlocked(ws, leave_days, note)
        invalidate_workspace_cache(slug)
        return serialize_workspace_uncached(ws)


@transaction.atomic
def apply_team_clarification(slug: str, clarification: str) -> dict[str, Any]:
    with workspace_lock(slug):
        ws = ReviewWorkspace.objects.select_for_update().get(slug=slug)
        ws.team_clarification_note = clarification
        ws.revision_version += 1
        RevisionEvent.objects.create(
            workspace=ws,
            label="Team clarification updated lesson without claiming faster approvals",
            user_context=clarification,
            affected_regions=["r-findings-bento", "r-plan-measures", "r-vault-shutter-hero"],
            timestamp_label=_now_label(),
        )
        ws.last_thought_steps = [
            "Recorded team clarification separately from approval-time logs",
            "Updated lesson & Next-Year Plan while keeping 18.4h–18.6h approval latency intact",
        ]
        ws.save(update_fields=["team_clarification_note", "revision_version", "last_thought_steps", "updated_at"])
        invalidate_workspace_cache(slug)
        return serialize_workspace_uncached(ws)


@transaction.atomic
def toggle_finding_dismiss(slug: str, finding_key: str) -> dict[str, Any]:
    with workspace_lock(slug):
        ws = ReviewWorkspace.objects.select_for_update().get(slug=slug)
        st, _ = FindingState.objects.get_or_create(workspace=ws, finding_key=finding_key)
        st.status = "active" if st.status == "dismissed" else "dismissed"
        st.save(update_fields=["status"])
        ws.revision_version += 1
        ws.last_thought_steps = [
            f"Toggled dismissal state for finding {finding_key}",
            "Updated downstream Plan & Shareable Story",
        ]
        ws.save(update_fields=["revision_version", "last_thought_steps", "updated_at"])
        invalidate_workspace_cache(slug)
        return serialize_workspace_uncached(ws)


@transaction.atomic
def update_plan_action(slug: str, action_key: str, patch: dict[str, Any]) -> dict[str, Any]:
    with workspace_lock(slug):
        ws = ReviewWorkspace.objects.select_for_update().get(slug=slug)
        ov, _ = PlanActionOverride.objects.get_or_create(workspace=ws, action_key=action_key)
        if "title" in patch:
            ov.title = patch["title"]
        if "firstStep" in patch:
            ov.first_step = patch["firstStep"]
        if "owner" in patch:
            ov.owner = patch["owner"]
        ov.status = patch.get("status", "edited")
        ov.save()
        ws.last_thought_steps = [f"Updated Next-Year Plan action {action_key}"]
        ws.save(update_fields=["last_thought_steps", "updated_at"])
        invalidate_workspace_cache(slug)
        return serialize_workspace_uncached(ws)


@transaction.atomic
def ask_question(slug: str, question: str) -> dict[str, Any]:
    with workspace_lock(slug):
        ws = ReviewWorkspace.objects.select_for_update().get(slug=slug)
        entries = list(ws.entries.select_related("source").all())
        duplicates = list(ws.duplicates.all())
        states_by_key = {s.finding_key: s for s in ws.finding_states.all()}
        findings = synthesize_findings(ws, entries, duplicates, states_by_key)

        res = answer_question(ws, entries, findings, question)
        if res["leaveDaysDetected"] is not None:
            _apply_leave_revision_unlocked(ws, res["leaveDaysDetected"], question)

        QuestionTurn.objects.create(
            workspace=ws,
            question=question.strip(),
            carried_topic=res["carriedTopic"],
            carried_period=res["carriedPeriod"],
            answer=res["answer"],
            citations=res["citations"],
            clarification_prompt=res["clarificationPrompt"],
            is_revised=ws.revision_version > 1,
            created_at_label=_now_label(),
        )
        ws.active_topic = res["carriedTopic"]
        ws.active_period = res["carriedPeriod"]
        ws.last_thought_steps = [
            f'Carried forward topic "{res["carriedTopic"]}" ({res["carriedPeriod"]})',
            f'Matched {len(res["citations"])} verifiable citation(s)',
            "Updated Q&A thread without speculating beyond evidence",
        ]
        ws.save(update_fields=["active_topic", "active_period", "last_thought_steps", "updated_at"])
        invalidate_workspace_cache(slug)
        return serialize_workspace_uncached(ws)


@transaction.atomic
def run_ai_report_analysis(slug: str) -> dict[str, Any]:
    with workspace_lock(slug):
        ws = ReviewWorkspace.objects.select_for_update().get(slug=slug)
        sources = list(ws.sources.all())
        entries = list(ws.entries.select_related("source").all())
        duplicates = list(ws.duplicates.all())
        states_by_key = {s.finding_key: s for s in ws.finding_states.all()}

        coverage = build_coverage(ws, sources, entries, duplicates)
        findings = synthesize_findings(ws, entries, duplicates, states_by_key)
        ai_res = ai_client.generate_report_analysis(ws.title, ws.scope, ws.review_year, findings, coverage)

        ws.ai_report_summary = ai_res["summary"]
        ws.ai_provider_meta = {
            "provider": ai_res["provider"],
            "model": ai_res["model"],
            "live": ai_res["live"],
        }
        ws.last_thought_steps = [
            f"Analyzed {len(findings)} finding(s) via {ai_res['model']} ({ai_res['provider']})",
            "Anchored AI synthesis strictly to verified citations",
        ]
        ws.save(update_fields=["ai_report_summary", "ai_provider_meta", "last_thought_steps", "updated_at"])
        invalidate_workspace_cache(slug)
        return serialize_workspace_uncached(ws)


@transaction.atomic
def run_ai_shareable_story(slug: str) -> dict[str, Any]:
    with workspace_lock(slug):
        ws = ReviewWorkspace.objects.select_for_update().get(slug=slug)
        entries = list(ws.entries.select_related("source").all())
        duplicates = list(ws.duplicates.all())
        states_by_key = {s.finding_key: s for s in ws.finding_states.all()}
        overrides_by_key = {o.action_key: o for o in ws.plan_overrides.all()}

        # Clear prior override first so we compute pure public sections
        ws.ai_story_override = {}
        findings = synthesize_findings(ws, entries, duplicates, states_by_key)
        plan_actions = build_plan_actions(ws, findings, overrides_by_key)
        base_story = build_shareable_story(ws, entries, findings, plan_actions)

        public_sections = [s for s in base_story["sections"] if not s.get("isRedacted")]
        ai_story = ai_client.generate_shareable_story(ws.title, ws.review_year, ws.scope, public_sections)

        ws.ai_story_override = ai_story
        ws.ai_provider_meta = {
            "provider": ai_story["provider"],
            "model": ai_story["model"],
            "live": ai_story["live"],
        }
        ws.last_thought_steps = [
            f"Filtered {len(base_story['redactedItems'])} private/derived item(s) before AI story generation",
            f"Generated shareable story via {ai_story['model']} ({ai_story['provider']})",
        ]
        ws.save(update_fields=["ai_story_override", "ai_provider_meta", "last_thought_steps", "updated_at"])
        invalidate_workspace_cache(slug)
        return serialize_workspace_uncached(ws)
