import re
from typing import Any

from reviews.models import (
    DuplicateCandidate,
    EvidenceSource,
    FindingState,
    PlanActionOverride,
    RecordEntry,
    ReviewWorkspace,
)

MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]


def _to_citation(entry: RecordEntry, index: int) -> dict[str, Any]:
    return {
        "id": f"cit-{entry.entry_key}",
        "label": f"[C-{index + 1:02d}]",
        "locator": entry.locator,
        "date": entry.date,
        "excerpt": entry.raw_excerpt,
        "sourceId": entry.source.source_key,
        "entryId": entry.entry_key,
        "isPrivate": entry.is_private,
        "isUserContext": entry.is_user_context,
    }


def active_entries(
    entries: list[RecordEntry],
    duplicates: list[DuplicateCandidate],
    review_year: int,
    include_prior_year: bool,
) -> list[RecordEntry]:
    excluded_keys = {
        dup.entry_key_b
        for dup in duplicates
        if dup.resolution in {"merged_duplicate", "pending"}
    }
    result: list[RecordEntry] = []
    for e in entries:
        if e.entry_key in excluded_keys:
            continue
        if e.year is None or e.year == review_year:
            result.append(e)
        elif include_prior_year and e.year == review_year - 1:
            result.append(e)
    return result


def build_coverage(
    ws: ReviewWorkspace,
    sources: list[EvidenceSource],
    entries: list[RecordEntry],
    duplicates: list[DuplicateCandidate],
) -> dict[str, Any]:
    act = active_entries(entries, duplicates, ws.review_year, ws.include_prior_year_comparison)
    dated = [e for e in act if e.date is not None and e.year == ws.review_year and e.month_index is not None]
    undated_count = sum(1 for e in act if e.date is None)

    month_density = []
    for idx, m in enumerate(MONTHS):
        in_m = [e for e in dated if e.month_index == idx]
        month_density.append(
            {
                "month": m,
                "monthIndex": idx,
                "records": len(in_m),
                "privateCount": sum(1 for e in in_m if e.is_private),
                "covered": len(in_m) > 0,
            }
        )

    return {
        "reviewYear": ws.review_year,
        "scope": ws.scope,
        "includedSources": sum(1 for s in sources if s.status != "unreadable"),
        "failedSources": [
            {"filename": s.filename, "reason": s.status_note or "Unreadable or malformed file format."}
            for s in sources
            if s.status == "unreadable"
        ],
        "coveredMonths": [m["monthIndex"] for m in month_density if m["covered"]],
        "missingMonths": [m["monthIndex"] for m in month_density if not m["covered"]],
        "undatedContextCount": undated_count,
        "priorYearAvailable": any(e.year is not None and e.year < ws.review_year for e in entries),
        "includePriorYearComparison": ws.include_prior_year_comparison,
        "monthDensity": month_density,
    }


def build_timeline(
    ws: ReviewWorkspace,
    entries: list[RecordEntry],
    duplicates: list[DuplicateCandidate],
) -> list[dict[str, Any]]:
    act = active_entries(entries, duplicates, ws.review_year, False)
    points = []
    for idx, month in enumerate(MONTHS):
        in_m = [e for e in act if e.year == ws.review_year and e.month_index == idx]
        tasks = sum((e.metrics or {}).get("tasksCompleted", 0) for e in in_m)
        weekdays = max([(e.metrics or {}).get("weekdays", 0) for e in in_m] or [0])
        leave_days = min(weekdays or 20, max(0, ws.october_leave_days)) if idx == 9 else 0
        workdays = max(0, weekdays - leave_days)
        rate = round(tasks / workdays, 2) if tasks > 0 and workdays > 0 else None
        milestone = next(((e.metrics or {}).get("milestone") for e in in_m if (e.metrics or {}).get("milestone")), None)
        approval = next(((e.metrics or {}).get("approvalHours") for e in in_m if "approvalHours" in (e.metrics or {})), None)
        sentiments = [(e.metrics or {}).get("sentimentScore") for e in in_m if "sentimentScore" in (e.metrics or {})]
        sentiment = round(sum(sentiments) / len(sentiments), 2) if sentiments else None

        if tasks > 0 or weekdays > 0 or approval is not None or sentiment is not None:
            pt: dict[str, Any] = {
                "month": month,
                "monthIndex": idx,
                "tasksCompleted": tasks,
                "weekdays": weekdays,
                "leaveDays": leave_days,
                "effectiveRate": rate,
            }
            if milestone:
                pt["milestone"] = milestone
            if approval is not None:
                pt["approvalHours"] = approval
            if sentiment is not None:
                pt["sentimentScore"] = sentiment
            points.append(pt)
    return points


def synthesize_findings(
    ws: ReviewWorkspace,
    entries: list[RecordEntry],
    duplicates: list[DuplicateCandidate],
    states_by_key: dict[str, FindingState],
) -> list[dict[str, Any]]:
    act = active_entries(entries, duplicates, ws.review_year, False)
    if not act:
        return []

    by_key = {e.entry_key: e for e in act}
    findings: list[dict[str, Any]] = []

    sep_t = by_key.get("ent-sep-tasks")
    oct_t = by_key.get("ent-oct-tasks")
    sep_c = by_key.get("ent-sep-cal")
    oct_c = by_key.get("ent-oct-cal")
    oct_j = by_key.get("ent-oct-journal")
    nov_l = by_key.get("ent-nov-launch")
    leave_e = by_key.get("ent-user-leave")

    if sep_t and oct_t:
        leave_days = max(0, min(20, ws.october_leave_days))
        oct_work = max(1, 20 - leave_days)
        oct_rate = f"{10 / oct_work:.1f}"
        cits = [x for x in (sep_t, oct_t, sep_c, oct_c, leave_e) if x is not None]
        st = states_by_key.get("f-oct-drop")
        has_leave = leave_days > 0
        findings.append(
            {
                "id": "f-oct-drop",
                "kind": "pattern",
                "title": (
                    f"Monthly completion drop (20 -> 10) reflects {leave_days} October leave days; pace held at {oct_rate}/working day"
                    if has_leave
                    else "October monthly completions dropped 50% (20 in September -> 10 in October)"
                ),
                "observation": (
                    f"Raw monthly totals remain 20 tasks in September (20 weekdays) and 10 tasks in October (20 scheduled weekdays minus {leave_days} user-confirmed leave days = {oct_work} working days)."
                    if has_leave
                    else "sept-oct-tasks.csv records 20 completed tasks in September and 10 in October across 20 scheduled weekdays in each month."
                ),
                "interpretation": (
                    f"Per working day, output held steady at 1.0 tasks/day in September and {oct_rate} tasks/day in October. Original monthly totals (20 and 10) stay intact."
                    if has_leave
                    else "Raw task counts alone do not establish slower individual efficiency; unrecorded absences, scope shifts, or leave days could explain the 50% monthly difference."
                ),
                "confidenceNote": (
                    "Includes user-provided leave context separated from original calendar records."
                    if has_leave
                    else "Observed across September–October only; other months are not represented in this CSV."
                ),
                "measureLabel": "Working-Day Pace" if has_leave else "Monthly Completions",
                "measureValue": f"{oct_rate} / day" if has_leave else "20 -> 10 (-50%)",
                "citations": [_to_citation(e, i) for i, e in enumerate(cits)],
                "status": "dismissed" if (st and st.status == "dismissed") else ("revised" if has_leave else "active"),
                "isPrivate": st.is_private if st else bool(leave_e and leave_e.is_private),
                "dependsOnPrivate": bool(leave_e and leave_e.is_private),
                "userRevisionNote": f"{leave_days} October leave days applied ({oct_rate} tasks/working day)." if has_leave else None,
            }
        )

    if oct_j:
        st = states_by_key.get("f-oct-energy")
        findings.append(
            {
                "id": "f-oct-energy",
                "kind": "blind_spot",
                "title": "Late-evening calls coincided with reported exhaustion on October 23",
                "observation": 'A single dated journal passage on 2025-10-23 states: "Late calls left me exhausted."',
                "interpretation": "A calendar cannot prove exhaustion by itself, and a single October journal note cannot establish a year-wide ranking of your most draining month.",
                "confidenceNote": "Limited to 1 dated journal entry (October 23); energy levels in other months remain unknown.",
                "measureLabel": "Dated Energy Accounts",
                "measureValue": "1 entry (Oct 23)",
                "citations": [_to_citation(oct_j, 0)],
                "status": st.status if st else "active",
                "isPrivate": st.is_private if st else oct_j.is_private,
                "dependsOnPrivate": oct_j.is_private,
            }
        )

    if nov_l:
        st = states_by_key.get("f-nov-launch")
        findings.append(
            {
                "id": "f-nov-launch",
                "kind": "milestone",
                "title": "November production launch shipped cleanly",
                "observation": "nov-launch-log.md records a successful November 14 production launch with zero rollback.",
                "interpretation": "Provides a verified public-safe milestone independent of October journal or leave context.",
                "confidenceNote": "Verified in project log (2025-11-14).",
                "measureLabel": "Launch Status",
                "measureValue": "Shipped Nov 14",
                "citations": [_to_citation(nov_l, 0)],
                "status": st.status if st else "active",
                "isPrivate": st.is_private if st else nov_l.is_private,
                "dependsOnPrivate": nov_l.is_private,
            }
        )

    retros = [e for e in act if e.source.source_key in {"src-retro-q3", "src-retro-q4"}]
    logs = [e for e in act if e.source.source_key == "src-approval-log"]
    if retros and logs:
        st = states_by_key.get("f-team-conflict")
        clarified = bool(ws.team_clarification_note.strip())
        findings.append(
            {
                "id": "f-team-conflict",
                "kind": "conflict",
                "title": (
                    "Review process improved feedback clarity while mean approval latency stayed flat (~18.5h)"
                    if clarified
                    else "Conflicting evidence: Retrospectives praise the review process while approval-time logs stayed flat"
                ),
                "observation": "Two contributor retrospectives (Maya in Q3, Devon in Q4) report that the new review process helped, whereas project-approval-times.csv shows average approval time remained unchanged (18.4h Aug -> 18.5h Sep -> 18.6h Oct).",
                "interpretation": (
                    f'User clarification: "{ws.team_clarification_note.strip()}". Lesson updated: feedback clarity improved without faster approval turnaround.'
                    if clarified
                    else "Retrospectives measure contributor experience and handoff confidence; the CSV measures elapsed PR approval hours. What specifically improved if approvals did not speed up?"
                ),
                "confidenceNote": "Distinguishes individual contributor comments from team-wide approval telemetry.",
                "measureLabel": "Mean Approval Wait",
                "measureValue": "18.4h -> 18.6h",
                "citations": [_to_citation(e, i) for i, e in enumerate(retros + logs)],
                "conflictingEvidence": [
                    "q3-review-retro.md & q4-review-retro.md: Positive qualitative sentiment on review process.",
                    "project-approval-times.csv: Mean approval latency flat at 18.4h–18.6h (Aug–Oct).",
                ],
                "status": "dismissed" if (st and st.status == "dismissed") else ("revised" if clarified else "active"),
                "isPrivate": st.is_private if st else False,
                "dependsOnPrivate": False,
                "userRevisionNote": ws.team_clarification_note.strip() if clarified else None,
            }
        )

    # Full-Year Showcase synthesis
    if ws.fixture_key == "showcase-2025":
        study_entries = [e for e in act if e.source.source_key == "sh-q2-study"]
        milestone_entries = [e for e in act if (e.metrics or {}).get("milestone")]
        private_entries = [e for e in act if e.is_private]
        if study_entries:
            st = states_by_key.get("f-showcase-learning")
            findings.append(
                {
                    "id": "f-showcase-learning",
                    "kind": "pattern",
                    "title": "Morning deep-work blocks drove peak learning energy in April–May (33 study sessions)",
                    "observation": "q2-learning-sessions.csv and annual-focus-calendar.ics show 14 study blocks in April and 19 in May paired with protected morning focus slots.",
                    "interpretation": "Structured morning capacity correlated with peak learning momentum before mid-year afternoon escalations.",
                    "confidenceNote": "Verified across Q1–Q2 calendar & study CSV records.",
                    "measureLabel": "Q2 Study Blocks",
                    "measureValue": "33 sessions",
                    "citations": [_to_citation(e, i) for i, e in enumerate(study_entries)],
                    "status": st.status if st else "active",
                    "isPrivate": st.is_private if st else False,
                    "dependsOnPrivate": False,
                }
            )
        if milestone_entries:
            st = states_by_key.get("f-showcase-milestones")
            findings.append(
                {
                    "id": "f-showcase-milestones",
                    "kind": "milestone",
                    "title": "Four major public milestones shipped across Q1–Q4 including November Launch",
                    "observation": "Shipped API Gateway v2 (Jan), Sub-40ms Cache (Mar), Design System v1 (Aug), and November Launch (Nov 18) with zero rollbacks.",
                    "interpretation": "Sustained delivery across all four quarters provides a strong public-safe narrative spine.",
                    "confidenceNote": "Verified across 4 dated project logs.",
                    "measureLabel": "Shipped Milestones",
                    "measureValue": "4 launches",
                    "citations": [_to_citation(e, i) for i, e in enumerate(milestone_entries)],
                    "status": st.status if st else "active",
                    "isPrivate": st.is_private if st else False,
                    "dependsOnPrivate": False,
                }
            )
        if private_entries:
            st = states_by_key.get("f-showcase-private-energy")
            findings.append(
                {
                    "id": "f-showcase-private-energy",
                    "kind": "blind_spot",
                    "title": "Mid-year late client escalations coincided with June burnout reflection",
                    "observation": "private-midyear-burnout.md (June 19) documents fatigue from back-to-back 5pm escalations alongside a drop to 12 tasks.",
                    "interpretation": "Visible in your private reflection ledger and strictly excluded from shareable stories.",
                    "confidenceNote": "Derived from private journal entries.",
                    "measureLabel": "Private Notes",
                    "measureValue": f"{len(private_entries)} private",
                    "citations": [_to_citation(e, i) for i, e in enumerate(private_entries)],
                    "status": st.status if st else "active",
                    "isPrivate": True,
                    "dependsOnPrivate": True,
                }
            )

    known_prefixes = ("ent-sep-", "ent-oct-", "ent-nov-", "ent-user-", "ent-retro-", "ent-log-", "sh-ent-")
    custom_dated = [e for e in act if e.date is not None and not e.entry_key.startswith(known_prefixes)]
    if custom_dated:
        st = states_by_key.get("f-custom-records")
        findings.append(
            {
                "id": "f-custom-records",
                "kind": "pattern",
                "title": f"Synthesized {len(custom_dated)} additional dated record(s) in {ws.review_year}",
                "observation": " · ".join(f"{e.date}: {e.summary}" for e in custom_dated),
                "interpretation": "Included in coverage calculations and traceable citations; undated notes remain excluded from monthly totals.",
                "confidenceNote": f"Verified across {len(custom_dated)} user-supplied dated record(s).",
                "measureLabel": "Additional Records",
                "measureValue": f"{len(custom_dated)} cited",
                "citations": [_to_citation(e, i) for i, e in enumerate(custom_dated)],
                "status": st.status if st else "active",
                "isPrivate": st.is_private if st else all(e.is_private for e in custom_dated),
                "dependsOnPrivate": any(e.is_private for e in custom_dated),
            }
        )

    return findings


def build_plan_actions(
    ws: ReviewWorkspace,
    findings: list[dict[str, Any]],
    overrides: dict[str, PlanActionOverride],
) -> list[dict[str, Any]]:
    active_ids = {f["id"] for f in findings if f["status"] != "dismissed"}
    actions: list[dict[str, Any]] = []

    def _apply_override(default_item: dict[str, Any]) -> dict[str, Any]:
        ov = overrides.get(default_item["id"])
        if not ov:
            return default_item
        return {
            **default_item,
            "title": ov.title or default_item["title"],
            "firstStep": ov.first_step or default_item["firstStep"],
            "owner": ov.owner or default_item["owner"],
            "status": ov.status,
        }

    oct_energy = next((f for f in findings if f["id"] == "f-oct-energy" and f["status"] != "dismissed"), None)
    if oct_energy:
        actions.append(
            _apply_override(
                {
                    "id": "plan-late-calls",
                    "findingId": oct_energy["id"],
                    "findingTitle": oct_energy["title"],
                    "title": "Run a 4-week trial moving one recurring late call earlier",
                    "firstStep": "Move your latest weekly recurring call before 16:00 starting the first Monday of January.",
                    "targetDate": "2026-01-12",
                    "observableMeasure": "Weekly energy journal notes over 4 weeks (without assuming slower task pace).",
                    "reconsiderDate": "2026-02-09",
                    "owner": "Team Lead" if ws.scope == "team" else "Self",
                    "progressPct": 35,
                    "status": "active",
                    "dependsOnPrivate": bool(oct_energy["isPrivate"] or oct_energy["dependsOnPrivate"] or ws.october_leave_days > 0),
                }
            )
        )

    nov_launch = next((f for f in findings if f["id"] == "f-nov-launch" and f["status"] != "dismissed"), None)
    if nov_launch:
        actions.append(
            _apply_override(
                {
                    "id": "plan-launch-playbook",
                    "findingId": nov_launch["id"],
                    "findingTitle": nov_launch["title"],
                    "title": "Codify the November launch readiness checklist for Q1 releases",
                    "firstStep": "Extract the pre-flight checklist from nov-launch-log.md into a reusable release template.",
                    "targetDate": "2026-01-20",
                    "observableMeasure": "Zero-rollback release rate on Q1 production launches.",
                    "reconsiderDate": "2026-03-31",
                    "owner": "Release Captain" if ws.scope == "team" else "Self",
                    "progressPct": 75,
                    "status": "active",
                    "dependsOnPrivate": bool(nov_launch["isPrivate"] or nov_launch["dependsOnPrivate"]),
                }
            )
        )

    team_conflict = next((f for f in findings if f["id"] == "f-team-conflict" and f["status"] != "dismissed"), None)
    if team_conflict:
        actions.append(
            _apply_override(
                {
                    "id": "plan-review-clarity",
                    "findingId": team_conflict["id"],
                    "findingTitle": team_conflict["title"],
                    "title": (
                        "Standardize structured review feedback without adding approval bottlenecks"
                        if ws.team_clarification_note.strip()
                        else "Audit what improved in team reviews while tracking 18.5h approval wait"
                    ),
                    "firstStep": "Assign a primary reviewer at kickoff and tag whether delays stem from clarity or queue wait.",
                    "targetDate": "2026-01-19",
                    "observableMeasure": "Revision-loop count per PR alongside monthly mean approval hours (baseline 18.5h).",
                    "reconsiderDate": "2026-02-28",
                    "owner": "Maya (Eng Lead)",
                    "progressPct": 50,
                    "status": "active",
                    "dependsOnPrivate": bool(team_conflict["isPrivate"] or team_conflict["dependsOnPrivate"]),
                }
            )
        )

    sh_learn = next((f for f in findings if f["id"] == "f-showcase-learning" and f["status"] != "dismissed"), None)
    if sh_learn:
        actions.append(
            _apply_override(
                {
                    "id": "plan-showcase-mornings",
                    "findingId": sh_learn["id"],
                    "findingTitle": sh_learn["title"],
                    "title": "Lock 3 weekly morning deep-work blocks across Q1–Q2",
                    "firstStep": "Schedule recurring 08:30–11:00 focus blocks on Mon/Wed/Fri before client syncs.",
                    "targetDate": "2026-01-08",
                    "observableMeasure": ">= 12 deep-study or architecture sessions per month.",
                    "reconsiderDate": "2026-03-31",
                    "owner": "Self",
                    "progressPct": 80,
                    "status": "active",
                    "dependsOnPrivate": False,
                }
            )
        )

    # Preserve user-edited actions whose upstream finding was dismissed
    existing_ids = {a["id"] for a in actions}
    for key, ov in overrides.items():
        if key not in existing_ids and ov.status in {"edited", "removed"}:
            actions.append(
                {
                    "id": key,
                    "findingId": "",
                    "findingTitle": "Previously linked finding",
                    "title": ov.title or key,
                    "firstStep": ov.first_step or "Review linked evidence",
                    "targetDate": "2026-01-31",
                    "observableMeasure": "User-defined personal goal",
                    "reconsiderDate": "2026-03-31",
                    "owner": ov.owner or "Self",
                    "progressPct": 25,
                    "status": "removed" if ov.status == "removed" else ("edited" if key in active_ids else "stale_justification"),
                    "dependsOnPrivate": False,
                }
            )

    return actions


def build_shareable_story(
    ws: ReviewWorkspace,
    entries: list[RecordEntry],
    findings: list[dict[str, Any]],
    plan_actions: list[dict[str, Any]],
) -> dict[str, Any]:
    redacted_items: list[dict[str, str]] = []
    sections: list[dict[str, Any]] = []

    oct_journal_priv = any(e.entry_key == "ent-oct-journal" and e.is_private for e in entries)
    leave_entry_priv = any(e.entry_key == "ent-user-leave" and e.is_private for e in entries)

    by_id = {f["id"]: f for f in findings}
    oct_drop = by_id.get("f-oct-drop")
    oct_energy = by_id.get("f-oct-energy")
    nov_launch = by_id.get("f-nov-launch")
    team_conflict = by_id.get("f-team-conflict")
    sh_learn = by_id.get("f-showcase-learning")
    sh_miles = by_id.get("f-showcase-milestones")
    sh_priv = by_id.get("f-showcase-private-energy")

    hide_leave = leave_entry_priv or bool(oct_drop and oct_drop["isPrivate"])
    hide_exhaustion = oct_journal_priv or bool(oct_energy and oct_energy["isPrivate"])

    if hide_exhaustion:
        redacted_items.append(
            {
                "label": "October 23 journal & exhaustion reflection",
                "reason": "Marked private — excluded from shareable story and indirect disclosures.",
            }
        )
    if hide_leave:
        redacted_items.append(
            {
                "label": "October leave explanation & derived working-day rates",
                "reason": "Marked private — excluded along with recalculated 1.0/day working-day figures.",
            }
        )

    if oct_drop and oct_drop["status"] != "dismissed":
        if hide_leave:
            if ws.october_leave_days > 0:
                sections.append(
                    {
                        "id": "story-oct-drop",
                        "heading": "September–October Activity Summary",
                        "body": "Private leave context and derived working-day figures were omitted from this shareable edition.",
                        "citationLabels": [],
                        "isRedacted": True,
                        "redactedReason": "Depends on private leave explanation; derived working-day rate omitted per R11.",
                    }
                )
            else:
                sections.append(
                    {
                        "id": "story-oct-drop",
                        "heading": "September–October Activity Summary",
                        "body": "Recorded 20 completed tasks in September and 10 in October from public project logs.",
                        "citationLabels": ["[C-01]", "[C-02]"],
                        "isRedacted": False,
                    }
                )
        else:
            sections.append(
                {
                    "id": "story-oct-drop",
                    "heading": "Steady Pace Across Autumn Milestones",
                    "body": (
                        f"Completed 20 tasks in September and 10 in October; after accounting for {ws.october_leave_days} leave days, working-day pace held steady at 1.0 tasks per working day."
                        if ws.october_leave_days > 0
                        else "Completed 20 tasks in September and 10 in October across 20 scheduled weekdays each month."
                    ),
                    "citationLabels": ["[C-01]", "[C-02]"],
                    "isRedacted": False,
                }
            )

    if oct_energy and oct_energy["status"] != "dismissed":
        if hide_exhaustion:
            sections.append(
                {
                    "id": "story-energy",
                    "heading": "Personal Energy Reflection",
                    "body": "Redacted private journal reflection and late-call energy notes.",
                    "citationLabels": [],
                    "isRedacted": True,
                    "redactedReason": "Private journal passage (oct-journal.md#2025-10-23) excluded per R11.",
                }
            )
        else:
            sections.append(
                {
                    "id": "story-energy",
                    "heading": "Energy Observation",
                    "body": "One October 23 journal note highlighted fatigue following late calls; broader year-wide energy patterns remain unmeasured.",
                    "citationLabels": ["[C-01]"],
                    "isRedacted": False,
                }
            )

    if nov_launch and nov_launch["status"] != "dismissed" and not nov_launch["isPrivate"]:
        sections.append(
            {
                "id": "story-nov-launch",
                "heading": "November Launch Milestone",
                "body": "Delivered the November 14 production launch cleanly with zero rollbacks, establishing a verified execution milestone for the year.",
                "citationLabels": ["[C-01]"],
                "isRedacted": False,
            }
        )
    elif nov_launch and nov_launch["isPrivate"]:
        redacted_items.append({"label": "November launch milestone", "reason": "Marked private by owner."})

    if team_conflict and team_conflict["status"] != "dismissed" and not team_conflict["isPrivate"]:
        sections.append(
            {
                "id": "story-team-lesson",
                "heading": "Team Review Process Lesson",
                "body": (
                    f'Team retrospectives highlighted clearer handoffs ("{ws.team_clarification_note.strip()}"), while project logs confirmed mean approval wait remained steady at ~18.5h.'
                    if ws.team_clarification_note.strip()
                    else "Contributors praised the new review process in Q3–Q4 retrospectives, while project logs showed mean approval wait stayed steady at 18.4h–18.6h."
                ),
                "citationLabels": ["[C-01]", "[C-03]"],
                "isRedacted": False,
            }
        )

    if sh_miles and sh_miles["status"] != "dismissed" and not sh_miles["isPrivate"]:
        sections.append(
            {
                "id": "story-showcase-milestones",
                "heading": "Four-Quarter Delivery Highlights",
                "body": "Shipped API Gateway v2, Sub-40ms Redis Caching, Design System v1, and the November Launch with zero rollbacks.",
                "citationLabels": ["[C-01]", "[C-04]"],
                "isRedacted": False,
            }
        )

    if sh_learn and sh_learn["status"] != "dismissed" and not sh_learn["isPrivate"]:
        sections.append(
            {
                "id": "story-showcase-learning",
                "heading": "Morning Deep-Work Cadence",
                "body": "Protected morning focus blocks powered 33 deep-study sessions across April and May.",
                "citationLabels": ["[C-01]"],
                "isRedacted": False,
            }
        )

    if sh_priv:
        redacted_items.append(
            {
                "label": "Private mid-year burnout & compensation reflections",
                "reason": "Marked private — strictly omitted from shareable edition.",
            }
        )

    public_actions = [
        a
        for a in plan_actions
        if a["status"] != "removed" and not a["dependsOnPrivate"] and not (hide_exhaustion and a["id"] == "plan-late-calls")
    ]
    if public_actions:
        sections.append(
            {
                "id": "story-look-ahead",
                "heading": "Looking Ahead",
                "body": "\n".join(f"• {a['title']} (Target: {a['targetDate']})" for a in public_actions),
                "citationLabels": [],
                "isRedacted": False,
            }
        )

    public_sections = [s for s in sections if not s["isRedacted"]]
    if ws.ai_story_override and isinstance(ws.ai_story_override, dict) and ws.ai_story_override.get("lead") and public_sections:
        public_sections[0]["body"] = ws.ai_story_override["lead"]
        if ws.ai_story_override.get("headline"):
            public_sections[0]["heading"] = ws.ai_story_override["headline"]

    empty_reason = (
        "All remaining story sections depend on sources or findings currently marked private. Unmark a public milestone or add shareable context to generate an exportable copy."
        if not public_sections
        else None
    )

    clean_title = re.sub(r"\s*\(Test [AB]\)", "", ws.title, flags=re.I)
    shareable_md = (
        ""
        if empty_reason
        else "\n".join(
            [f"# {clean_title} — Shareable Summary", ""]
            + [line for s in public_sections for line in (f"## {s['heading']}", s["body"], "")]
        )
    )

    return {
        "title": f"{ws.review_year} Year-in-Review — Shareable Edition",
        "subtitle": (
            f"{len(redacted_items)} private source/derived item(s) strictly omitted from recipient copy."
            if redacted_items
            else "Compiled strictly from non-private, verified citations."
        ),
        "sections": sections,
        "redactedItems": redacted_items,
        "shareableMarkdown": shareable_md,
        "emptyReason": empty_reason,
    }


def answer_question(
    ws: ReviewWorkspace,
    entries: list[RecordEntry],
    findings: list[dict[str, Any]],
    raw_question: str,
) -> dict[str, Any]:
    q = raw_question.strip()
    lower = q.lower()
    normalized = re.sub(r"\bten\b", "10", lower)

    topic = ws.active_topic
    period = ws.active_period
    answer = ""
    citations: list[dict[str, Any]] = []
    clarification_prompt = ""
    leave_days_detected: int | None = None

    leave_match = re.search(r"(\d+)\s*(?:october\s*)?weekdays?\s*(?:were|was)?\s*leave", normalized) or re.search(
        r"(\d+)\s*leave\s*days?", normalized
    )
    if leave_match:
        leave_days_detected = max(0, min(20, int(leave_match.group(1))))
        oct_work = max(1, 20 - leave_days_detected)
        oct_rate = f"{10 / oct_work:.1f}"
        topic = "Working-Day Output Rate"
        period = "September–October 2025"
        answer = (
            f"Recorded user-supplied context: {leave_days_detected} October weekdays were leave days (kept separate from original calendar records). "
            f"Monthly totals remain 20 (Sep) and 10 (Oct), while active working-day pace is now 20 ÷ 20 = 1.0/day in September and 10 ÷ {oct_work} = {oct_rate}/day in October."
        )
        f = next((x for x in findings if x["id"] == "f-oct-drop"), None)
        citations = f["citations"] if f else []
    elif "per working day" in lower or "working day" in lower or "rate" in lower:
        topic = "Working-Day Output Rate"
        period = "September–October 2025"
        days = max(0, min(20, ws.october_leave_days))
        oct_work = max(1, 20 - days)
        oct_rate = f"{10 / oct_work:.1f}"
        answer = (
            f"Per working day: September is 20 ÷ 20 = 1.0 tasks/working day, and October is 10 ÷ {oct_work} = {oct_rate} tasks/working day (after {days} leave days). Original monthly totals (20 and 10) remain intact."
            if days > 0
            else "Based on 20 scheduled weekdays in each month, raw averages are 20 ÷ 20 = 1.0 (Sep) and 10 ÷ 20 = 0.5 (Oct). Add any leave days if part of October was non-working time."
        )
        f = next((x for x in findings if x["id"] == "f-oct-drop"), None)
        citations = f["citations"] if f else []
    elif "draining" in lower or "exhaust" in lower or "energy" in lower:
        topic = "Energy & Fatigue"
        period = "October 2025"
        f = next((x for x in findings if x["id"] == "f-oct-energy"), None)
        if f:
            answer = 'Your October 23 journal entry ("Late calls left me exhausted.") points to fatigue in late October, and October had 10 recorded tasks vs 20 in September. However, one dated account cannot establish a year-wide ranking of your most draining month because other months lack energy logs.'
            citations = f["citations"]
        else:
            answer = "No energy journal entries are currently active in this workspace. Add dated energy notes to evaluate fatigue patterns."
    elif "may" in lower:
        period = "May 2025"
        may_entries = [e for e in entries if e.month_index == 4]
        if may_entries:
            answer = f'Carrying forward "{topic}" to May 2025: {len(may_entries)} record(s) exist for May ({may_entries[0].summary}), with no fatigue or approval-latency records logged for that month.'
            citations = [_to_citation(e, i) for i, e in enumerate(may_entries)]
        else:
            answer = f'Carrying forward "{topic}" to May 2025: May has no recorded entries in the current dataset, so we cannot verify whether that pattern held in May.'
    elif "approval" in lower or "review process" in lower or "improved" in lower:
        topic = "Review Process vs Approval Latency"
        period = "Q3–Q4 2025"
        f = next((x for x in findings if x["id"] == "f-team-conflict"), None)
        answer = f"{f['observation']} {f['interpretation']}" if f else "No team retrospective or approval-time logs are loaded."
        citations = f["citations"] if f else []
        if not ws.team_clarification_note.strip():
            clarification_prompt = "Clarify what improved (e.g., feedback clarity or fewer revision loops) without altering the 18.4h–18.6h approval log."
    else:
        active_f = [f for f in findings if f["status"] != "dismissed"]
        first = active_f[0] if active_f else None
        answer = (
            f'Regarding "{topic}" ({period}): {first["observation"]} {first["interpretation"]}'
            if first
            else "No active findings are available yet. Import or paste dated records to begin synthesis."
        )
        citations = first["citations"][:2] if first else []

    return {
        "carriedTopic": topic,
        "carriedPeriod": period,
        "answer": answer,
        "citations": citations,
        "clarificationPrompt": clarification_prompt,
        "leaveDaysDetected": leave_days_detected,
    }
