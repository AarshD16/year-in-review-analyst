from typing import Any

from common.cache import get_or_set_cached, get_workspace_cache_key
from reviews.models import ReviewWorkspace
from reviews.synthesis import (
    build_coverage,
    build_plan_actions,
    build_shareable_story,
    build_timeline,
    synthesize_findings,
)


def serialize_workspace_uncached(ws: ReviewWorkspace) -> dict[str, Any]:
    sources = list(ws.sources.all())
    entries = list(ws.entries.select_related("source").all())
    duplicates = list(ws.duplicates.all())
    states_by_key = {s.finding_key: s for s in ws.finding_states.all()}
    overrides_by_key = {o.action_key: o for o in ws.plan_overrides.all()}
    questions = list(ws.questions.all())
    revisions = list(ws.revisions.all())

    entry_counts_by_src: dict[int, int] = {}
    for e in entries:
        entry_counts_by_src[e.source_id] = entry_counts_by_src.get(e.source_id, 0) + 1

    coverage = build_coverage(ws, sources, entries, duplicates)
    timeline = build_timeline(ws, entries, duplicates)
    findings = synthesize_findings(ws, entries, duplicates, states_by_key)
    plan_actions = build_plan_actions(ws, findings, overrides_by_key)
    story = build_shareable_story(ws, entries, findings, plan_actions)

    return {
        "id": ws.slug,
        "fixtureKey": ws.fixture_key,
        "title": ws.title,
        "scope": ws.scope,
        "reviewYear": ws.review_year,
        "revisionVersion": ws.revision_version,
        "octoberLeaveDays": ws.october_leave_days,
        "teamClarificationNote": ws.team_clarification_note,
        "includePriorYearComparison": ws.include_prior_year_comparison,
        "strictPrivacyRedaction": ws.strict_privacy_redaction,
        "activeTopic": ws.active_topic,
        "activePeriod": ws.active_period,
        "lastThoughtSteps": ws.last_thought_steps or [],
        "aiReportSummary": ws.ai_report_summary,
        "aiProviderMeta": ws.ai_provider_meta or {},
        "sources": [
            {
                "id": s.source_key,
                "filename": s.filename,
                "kind": s.kind,
                "status": s.status,
                "statusNote": s.status_note or None,
                "isPrivate": s.is_private,
                "isUserContext": s.is_user_context,
                "contributor": s.contributor or None,
                "entryCount": entry_counts_by_src.get(s.id, 0),
            }
            for s in sources
        ],
        "entries": [
            {
                "id": e.entry_key,
                "sourceId": e.source.source_key,
                "date": e.date,
                "year": e.year,
                "monthIndex": e.month_index,
                "summary": e.summary,
                "rawExcerpt": e.raw_excerpt,
                "locator": e.locator,
                "contributor": e.contributor or None,
                "isPrivate": e.is_private,
                "isUserContext": e.is_user_context,
                "duplicateGroupId": e.duplicate_group_id or None,
                "metrics": e.metrics or {},
            }
            for e in entries
        ],
        "duplicates": [
            {
                "id": d.dup_key,
                "entryIds": [d.entry_key_a, d.entry_key_b],
                "title": d.title,
                "similarityReason": d.similarity_reason,
                "resolution": d.resolution,
            }
            for d in duplicates
        ],
        "coverage": coverage,
        "findings": findings,
        "questions": [
            {
                "id": f"q-{q.id}",
                "question": q.question,
                "carriedTopic": q.carried_topic,
                "carriedPeriod": q.carried_period,
                "answer": q.answer,
                "citations": q.citations or [],
                "clarificationPrompt": q.clarification_prompt or None,
                "isRevised": q.is_revised,
                "createdAt": q.created_at_label,
            }
            for q in questions
        ],
        "revisions": [
            {
                "id": f"rev-{r.id}",
                "label": r.label,
                "userContext": r.user_context,
                "affectedRegions": r.affected_regions or [],
                "timestamp": r.timestamp_label,
            }
            for r in revisions[:15]
        ],
        "planActions": plan_actions,
        "timeline": timeline,
        "story": story,
    }


def get_workspace_payload(slug: str) -> tuple[dict[str, Any], bool]:
    cache_key = get_workspace_cache_key(slug, "detail")

    def _build() -> dict[str, Any]:
        ws = (
            ReviewWorkspace.objects.prefetch_related(
                "sources",
                "entries__source",
                "duplicates",
                "finding_states",
                "questions",
                "revisions",
                "plan_overrides",
            )
            .get(slug=slug)
        )
        return serialize_workspace_uncached(ws)

    return get_or_set_cached(cache_key, _build)


def list_workspace_summaries() -> list[dict[str, Any]]:
    def _build() -> list[dict[str, Any]]:
        return [
            {
                "id": w.slug,
                "fixtureKey": w.fixture_key,
                "title": w.title,
                "scope": w.scope,
                "reviewYear": w.review_year,
            }
            for w in ReviewWorkspace.objects.all().order_by("slug")
        ]

    data, _ = get_or_set_cached("ws_list:all", _build, ttl=120)
    return data
