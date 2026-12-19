SEEDS = {
    "almanak-2025": {
        "slug": "almanak-2025",
        "fixture_key": "almanak-2025",
        "title": "2025 Annual Chronicle",
        "scope": "individual",
        "review_year": 2025,
        "active_topic": "Annual Cadence & Launches",
        "active_period": "Jan–Dec 2025",
        "ai_report_summary": (
            "Across all 12 months of 2025, 224 tasks were completed across 4 major production launches "
            "(API Gateway v2, Sub-40ms Redis Cache, Design System v1, and November Launch). "
            "Private energy & compensation reflections stay strictly redacted from shareable exports."
        ),
        "starter_question": {
            "question": "Was October my most draining month?",
            "carried_topic": "Energy & Fatigue",
            "carried_period": "October 2025",
            "answer": (
                'Your October 23 journal entry ("Late calls left me exhausted.") points to fatigue in late October, '
                "and October had 10 recorded tasks vs 20 in September. However, one dated account cannot establish a "
                "year-wide ranking of your most draining month because other months lack energy logs."
            ),
        },
        "sources": [
            {"source_key": "src-tasks-csv", "filename": "2025-delivery-metrics.csv", "kind": "activity_csv", "status": "parsed", "is_private": False},
            {"source_key": "src-calendar-ics", "filename": "2025-focus-calendar.ics", "kind": "calendar", "status": "parsed", "is_private": False},
            {"source_key": "src-shipping-log", "filename": "q1-q4-shipping-ledger.md", "kind": "project_log", "status": "parsed", "is_private": False},
            {"source_key": "src-q2-study", "filename": "q2-learning-sessions.csv", "kind": "journal", "status": "parsed", "is_private": False},
            {"source_key": "src-oct-journal", "filename": "private-oct-energy-journal.md", "kind": "journal", "status": "parsed", "is_private": True},
            {"source_key": "src-comp-journal", "filename": "private-compensation-review.md", "kind": "journal", "status": "parsed", "is_private": True},
            {"source_key": "src-q2-dup-a", "filename": "q2-study-export-copy1.md", "kind": "journal", "status": "parsed", "is_private": False},
            {"source_key": "src-q2-dup-b", "filename": "q2-study-export-copy2.md", "kind": "journal", "status": "parsed", "is_private": False},
            {"source_key": "src-north-star", "filename": "annual-north-star.md", "kind": "journal", "status": "parsed", "is_private": False},
        ],
        "entries": [
            {"entry_key": "ent-jan-tasks", "source_key": "src-tasks-csv", "date": "2025-01-31", "year": 2025, "month_index": 0, "summary": "January completed tasks: 16", "raw_excerpt": "month=2025-01, completed_tasks=16, status=closed", "locator": "2025-delivery-metrics.csv:row-2", "metrics": {"tasksCompleted": 16, "weekdays": 21}},
            {"entry_key": "ent-feb-tasks", "source_key": "src-tasks-csv", "date": "2025-02-28", "year": 2025, "month_index": 1, "summary": "February completed tasks: 18", "raw_excerpt": "month=2025-02, completed_tasks=18, status=closed", "locator": "2025-delivery-metrics.csv:row-3", "metrics": {"tasksCompleted": 18, "weekdays": 20}},
            {"entry_key": "ent-mar-tasks", "source_key": "src-tasks-csv", "date": "2025-03-31", "year": 2025, "month_index": 2, "summary": "March completed tasks: 22", "raw_excerpt": "month=2025-03, completed_tasks=22, status=closed", "locator": "2025-delivery-metrics.csv:row-4", "metrics": {"tasksCompleted": 22, "weekdays": 21}},
            {"entry_key": "ent-apr-tasks", "source_key": "src-tasks-csv", "date": "2025-04-30", "year": 2025, "month_index": 3, "summary": "April completed tasks: 19", "raw_excerpt": "month=2025-04, completed_tasks=19, status=closed", "locator": "2025-delivery-metrics.csv:row-5", "metrics": {"tasksCompleted": 19, "weekdays": 21}},
            {"entry_key": "ent-may-tasks", "source_key": "src-tasks-csv", "date": "2025-05-31", "year": 2025, "month_index": 4, "summary": "May completed tasks: 24", "raw_excerpt": "month=2025-05, completed_tasks=24, status=closed", "locator": "2025-delivery-metrics.csv:row-6", "metrics": {"tasksCompleted": 24, "weekdays": 22}},
            {"entry_key": "ent-jun-tasks", "source_key": "src-tasks-csv", "date": "2025-06-30", "year": 2025, "month_index": 5, "summary": "June completed tasks: 17", "raw_excerpt": "month=2025-06, completed_tasks=17, status=closed", "locator": "2025-delivery-metrics.csv:row-7", "metrics": {"tasksCompleted": 17, "weekdays": 20}},
            {"entry_key": "ent-jul-tasks", "source_key": "src-tasks-csv", "date": "2025-07-31", "year": 2025, "month_index": 6, "summary": "July completed tasks: 15", "raw_excerpt": "month=2025-07, completed_tasks=15, status=closed", "locator": "2025-delivery-metrics.csv:row-8", "metrics": {"tasksCompleted": 15, "weekdays": 18}},
            {"entry_key": "ent-aug-tasks", "source_key": "src-tasks-csv", "date": "2025-08-31", "year": 2025, "month_index": 7, "summary": "August completed tasks: 21", "raw_excerpt": "month=2025-08, completed_tasks=21, status=closed", "locator": "2025-delivery-metrics.csv:row-9", "metrics": {"tasksCompleted": 21, "weekdays": 21}},
            {"entry_key": "ent-sep-tasks", "source_key": "src-tasks-csv", "date": "2025-09-30", "year": 2025, "month_index": 8, "summary": "September completed tasks: 20", "raw_excerpt": "month=2025-09, completed_tasks=20, status=closed", "locator": "2025-delivery-metrics.csv:row-10", "metrics": {"tasksCompleted": 20}},
            {"entry_key": "ent-oct-tasks", "source_key": "src-tasks-csv", "date": "2025-10-31", "year": 2025, "month_index": 9, "summary": "October completed tasks: 10", "raw_excerpt": "month=2025-10, completed_tasks=10, status=closed", "locator": "2025-delivery-metrics.csv:row-11", "metrics": {"tasksCompleted": 10}},
            {"entry_key": "ent-nov-tasks", "source_key": "src-tasks-csv", "date": "2025-11-30", "year": 2025, "month_index": 10, "summary": "November completed tasks: 23", "raw_excerpt": "month=2025-11, completed_tasks=23, status=closed", "locator": "2025-delivery-metrics.csv:row-12", "metrics": {"tasksCompleted": 23, "weekdays": 20}},
            {"entry_key": "ent-dec-tasks", "source_key": "src-tasks-csv", "date": "2025-12-18", "year": 2025, "month_index": 11, "summary": "December completed tasks: 19", "raw_excerpt": "month=2025-12, completed_tasks=19, status=closed", "locator": "2025-delivery-metrics.csv:row-13", "metrics": {"tasksCompleted": 19, "weekdays": 18}},

            {"entry_key": "ent-feb-cal", "source_key": "src-calendar-ics", "date": "2025-02-14", "year": 2025, "month_index": 1, "summary": "February: Protected 3 morning deep-work blocks weekly", "raw_excerpt": "VEVENT: Morning Deep Work (08:30-11:00) — 12 blocks completed.", "locator": "2025-focus-calendar.ics@2025-02", "metrics": {"weekdays": 20}},
            {"entry_key": "ent-jul-cal", "source_key": "src-calendar-ics", "date": "2025-07-15", "year": 2025, "month_index": 6, "summary": "July: Summer recharge week & onboarding handbook sprint", "raw_excerpt": "VEVENT: Summer recharge week + engineering onboarding rewrite.", "locator": "2025-focus-calendar.ics@2025-07", "metrics": {"weekdays": 18}},
            {"entry_key": "ent-sep-cal", "source_key": "src-calendar-ics", "date": "2025-09-01", "year": 2025, "month_index": 8, "summary": "September working calendar: 20 weekdays scheduled", "raw_excerpt": "VEVENT: September Work Schedule — 20 weekdays", "locator": "2025-focus-calendar.ics@2025-09", "metrics": {"weekdays": 20}},
            {"entry_key": "ent-oct-cal", "source_key": "src-calendar-ics", "date": "2025-10-01", "year": 2025, "month_index": 9, "summary": "October working calendar: 20 weekdays scheduled", "raw_excerpt": "VEVENT: October Work Schedule — 20 weekdays", "locator": "2025-focus-calendar.ics@2025-10", "metrics": {"weekdays": 20}},
            {"entry_key": "ent-dec-cal", "source_key": "src-calendar-ics", "date": "2025-12-08", "year": 2025, "month_index": 11, "summary": "December: Locked 2026 morning focus calendar blocks", "raw_excerpt": "VEVENT: Q1 2026 Protected Focus Architecture — Recurring.", "locator": "2025-focus-calendar.ics@2025-12", "metrics": {"weekdays": 18}},

            {"entry_key": "ent-jan-ship", "source_key": "src-shipping-log", "date": "2025-01-22", "year": 2025, "month_index": 0, "summary": "January: Shipped Core API Gateway v2 refactor", "raw_excerpt": "2025-01-22: Migrated 14 endpoints to typed contracts with zero downtime.", "locator": "q1-q4-shipping-ledger.md#L4", "metrics": {"milestone": "API Gateway v2"}},
            {"entry_key": "ent-mar-ship", "source_key": "src-shipping-log", "date": "2025-03-28", "year": 2025, "month_index": 2, "summary": "March: Reduced p95 latency from 180ms to 38ms via Redis cache", "raw_excerpt": "2025-03-28: Sub-40ms Redis read-through layer deployed to production.", "locator": "q1-q4-shipping-ledger.md#L12", "metrics": {"milestone": "Sub-40ms Redis Cache"}},
            {"entry_key": "ent-aug-ship", "source_key": "src-shipping-log", "date": "2025-08-25", "year": 2025, "month_index": 7, "summary": "August: Shipped Swiss Archival Design System v1", "raw_excerpt": "2025-08-25: Released unified 60-30-10 component tokens across 3 apps.", "locator": "q1-q4-shipping-ledger.md#L21", "metrics": {"milestone": "Design System v1"}},
            {"entry_key": "ent-nov-launch", "source_key": "src-shipping-log", "date": "2025-11-18", "year": 2025, "month_index": 10, "summary": "November launch milestone shipped cleanly (99.8% uptime)", "raw_excerpt": "2025-11-18: November production launch shipped with zero rollbacks.", "locator": "q1-q4-shipping-ledger.md#L30", "metrics": {"milestone": "November Launch"}},

            {"entry_key": "ent-apr-study", "source_key": "src-q2-study", "date": "2025-04-18", "year": 2025, "month_index": 3, "summary": "April: Completed 14 systems-design study sessions", "raw_excerpt": "month=2025-04, study_blocks=14, morning_energy=high", "locator": "q2-learning-sessions.csv:row-2", "metrics": {"sentimentScore": 0.78}},
            {"entry_key": "ent-may-study", "source_key": "src-q2-study", "date": "2025-05-20", "year": 2025, "month_index": 4, "summary": "May: Peak learning streak — 19 study blocks", "raw_excerpt": "month=2025-05, study_blocks=19, morning_energy=peak", "locator": "q2-learning-sessions.csv:row-3", "metrics": {"sentimentScore": 0.86}},

            {"entry_key": "ent-oct-journal", "source_key": "src-oct-journal", "date": "2025-10-23", "year": 2025, "month_index": 9, "summary": "October 23 private journal reflection on late calls", "raw_excerpt": "Late calls left me exhausted.", "locator": "private-oct-energy-journal.md#2025-10-23", "is_private": True, "metrics": {"sentimentScore": -0.6}},
            {"entry_key": "ent-oct-comp", "source_key": "src-comp-journal", "date": "2025-10-14", "year": 2025, "month_index": 9, "summary": "October 14 private compensation & role-scope reflection", "raw_excerpt": "Private note: Negotiated staff-track compensation band and late-call boundaries.", "locator": "private-compensation-review.md#L3", "is_private": True, "metrics": {}},

            {"entry_key": "ent-q2-dup-1", "source_key": "src-q2-dup-a", "date": "2025-05-15", "year": 2025, "month_index": 4, "summary": "Q2 focus sprint: 14 learning sessions logged", "raw_excerpt": "May learning sprint export logged 14 deep-study blocks.", "locator": "q2-study-export-copy1.md#L3", "duplicate_group_id": "dup-q2-study", "metrics": {}},
            {"entry_key": "ent-q2-dup-2", "source_key": "src-q2-dup-b", "date": "2025-05-15", "year": 2025, "month_index": 4, "summary": "Q2 focus sprint: 14 learning sessions logged (duplicate export)", "raw_excerpt": "May learning sprint export logged 14 deep-study blocks.", "locator": "q2-study-export-copy2.md#L3", "duplicate_group_id": "dup-q2-study", "metrics": {}},

            {"entry_key": "ent-undated-north-star", "source_key": "src-north-star", "date": None, "year": 2025, "month_index": None, "summary": "Undated principle: Protect morning craft before reactive meetings", "raw_excerpt": "My best work consistently happens before noon when calendars stay clear.", "locator": "annual-north-star.md#L1", "metrics": {}},
        ],
        "duplicates": [
            {
                "dup_key": "dup-q2-study",
                "entry_key_a": "ent-q2-dup-1",
                "entry_key_b": "ent-q2-dup-2",
                "title": "Repeated Q2 learning-session export",
                "similarity_reason": "Identical date (2025-05-15) and identical 14-session excerpt across two exported markdown files.",
                "resolution": "pending",
            }
        ],
    },
    "studio-team-2025": {
        "slug": "studio-team-2025",
        "fixture_key": "studio-team-2025",
        "title": "2025 Product Studio Retro",
        "scope": "team",
        "review_year": 2025,
        "active_topic": "Review Process & Approval Latency",
        "active_period": "Jan–Dec 2025",
        "ai_report_summary": (
            "Across 12 months of studio telemetry, contributors praised review handoff clarity in Q3–Q4 "
            "while mean PR approval wait remained steady at 18.3h–19.2h. Private incident postmortems remain strictly sealed."
        ),
        "starter_question": {
            "question": "Did the new review process speed up PR approvals?",
            "carried_topic": "Review Process vs Approval Latency",
            "carried_period": "Q3–Q4 2025",
            "answer": (
                "Q3–Q4 retrospectives praise the new review checklist, whereas 2025-approval-latency-log.csv shows "
                "mean approval wait remained flat (18.4h Aug -> 18.5h Sep -> 18.6h Oct). Clarify what improved "
                "qualitatively without claiming faster approvals."
            ),
        },
        "sources": [
            {"source_key": "src-retro-q1q2", "filename": "q1-q2-platform-retros.md", "kind": "retrospective", "status": "parsed", "is_private": False, "contributor": "Elena (Staff Infra)"},
            {"source_key": "src-retro-q3", "filename": "q3-review-retro.md", "kind": "retrospective", "status": "parsed", "is_private": False, "contributor": "Maya (Eng Lead)"},
            {"source_key": "src-retro-q4", "filename": "q4-review-retro.md", "kind": "retrospective", "status": "parsed", "is_private": False, "contributor": "Devon (Support Rotation)"},
            {"source_key": "src-approval-log", "filename": "2025-approval-latency-log.csv", "kind": "project_log", "status": "parsed", "is_private": False},
            {"source_key": "src-team-private", "filename": "private-incident-postmortem.md", "kind": "journal", "status": "parsed", "is_private": True, "contributor": "On-Call Rotation"},
        ],
        "entries": [
            {"entry_key": "ent-team-jan", "source_key": "src-approval-log", "date": "2025-01-31", "year": 2025, "month_index": 0, "summary": "January mean approval wait: 19.2h across 38 PRs", "raw_excerpt": "month=2025-01, avg_approval_hours=19.2, prs=38", "locator": "2025-approval-latency-log.csv:row-2", "metrics": {"approvalHours": 19.2, "tasksCompleted": 38, "weekdays": 21}},
            {"entry_key": "ent-team-feb", "source_key": "src-approval-log", "date": "2025-02-28", "year": 2025, "month_index": 1, "summary": "February mean approval wait: 18.9h across 40 PRs", "raw_excerpt": "month=2025-02, avg_approval_hours=18.9, prs=40", "locator": "2025-approval-latency-log.csv:row-3", "metrics": {"approvalHours": 18.9, "tasksCompleted": 40, "weekdays": 20}},
            {"entry_key": "ent-team-mar", "source_key": "src-approval-log", "date": "2025-03-31", "year": 2025, "month_index": 2, "summary": "March mean approval wait: 18.8h across 43 PRs", "raw_excerpt": "month=2025-03, avg_approval_hours=18.8, prs=43", "locator": "2025-approval-latency-log.csv:row-4", "metrics": {"approvalHours": 18.8, "tasksCompleted": 43, "weekdays": 21, "milestone": "Q1 Platform Hardening"}},
            {"entry_key": "ent-team-apr", "source_key": "src-approval-log", "date": "2025-04-30", "year": 2025, "month_index": 3, "summary": "April mean approval wait: 18.7h across 41 PRs", "raw_excerpt": "month=2025-04, avg_approval_hours=18.7, prs=41", "locator": "2025-approval-latency-log.csv:row-5", "metrics": {"approvalHours": 18.7, "tasksCompleted": 41, "weekdays": 21}},
            {"entry_key": "ent-team-may", "source_key": "src-approval-log", "date": "2025-05-31", "year": 2025, "month_index": 4, "summary": "May mean approval wait: 18.5h across 45 PRs", "raw_excerpt": "month=2025-05, avg_approval_hours=18.5, prs=45", "locator": "2025-approval-latency-log.csv:row-6", "metrics": {"approvalHours": 18.5, "tasksCompleted": 45, "weekdays": 22}},
            {"entry_key": "ent-team-jun", "source_key": "src-approval-log", "date": "2025-06-30", "year": 2025, "month_index": 5, "summary": "June mean approval wait: 18.6h across 39 PRs", "raw_excerpt": "month=2025-06, avg_approval_hours=18.6, prs=39", "locator": "2025-approval-latency-log.csv:row-7", "metrics": {"approvalHours": 18.6, "tasksCompleted": 39, "weekdays": 20}},
            {"entry_key": "ent-team-jul", "source_key": "src-approval-log", "date": "2025-07-31", "year": 2025, "month_index": 6, "summary": "July mean approval wait: 18.5h across 37 PRs", "raw_excerpt": "month=2025-07, avg_approval_hours=18.5, prs=37", "locator": "2025-approval-latency-log.csv:row-8", "metrics": {"approvalHours": 18.5, "tasksCompleted": 37, "weekdays": 18}},
            {"entry_key": "ent-log-aug", "source_key": "src-approval-log", "date": "2025-08-29", "year": 2025, "month_index": 7, "summary": "August mean approval wait: 18.4h (baseline)", "raw_excerpt": "month=2025-08, avg_approval_hours=18.4, prs=42", "locator": "2025-approval-latency-log.csv:row-9", "metrics": {"approvalHours": 18.4, "tasksCompleted": 42, "weekdays": 21}},
            {"entry_key": "ent-log-sep", "source_key": "src-approval-log", "date": "2025-09-30", "year": 2025, "month_index": 8, "summary": "September mean approval wait: 18.5h (unchanged)", "raw_excerpt": "month=2025-09, avg_approval_hours=18.5, prs=44", "locator": "2025-approval-latency-log.csv:row-10", "metrics": {"approvalHours": 18.5, "tasksCompleted": 44, "weekdays": 20}},
            {"entry_key": "ent-log-oct", "source_key": "src-approval-log", "date": "2025-10-31", "year": 2025, "month_index": 9, "summary": "October mean approval wait: 18.6h (unchanged)", "raw_excerpt": "month=2025-10, avg_approval_hours=18.6, prs=45", "locator": "2025-approval-latency-log.csv:row-11", "metrics": {"approvalHours": 18.6, "tasksCompleted": 45, "weekdays": 20}},
            {"entry_key": "ent-team-nov", "source_key": "src-approval-log", "date": "2025-11-30", "year": 2025, "month_index": 10, "summary": "November mean approval wait: 18.4h across 48 PRs", "raw_excerpt": "month=2025-11, avg_approval_hours=18.4, prs=48", "locator": "2025-approval-latency-log.csv:row-12", "metrics": {"approvalHours": 18.4, "tasksCompleted": 48, "weekdays": 20, "milestone": "November Studio Launch"}},
            {"entry_key": "ent-team-dec", "source_key": "src-approval-log", "date": "2025-12-18", "year": 2025, "month_index": 11, "summary": "December mean approval wait: 18.3h across 36 PRs", "raw_excerpt": "month=2025-12, avg_approval_hours=18.3, prs=36", "locator": "2025-approval-latency-log.csv:row-13", "metrics": {"approvalHours": 18.3, "tasksCompleted": 36, "weekdays": 18}},
            {"entry_key": "ent-retro-q1", "source_key": "src-retro-q1q2", "date": "2025-03-25", "year": 2025, "month_index": 2, "summary": "Q1 retro: Typed API contracts eliminated staging regressions", "raw_excerpt": "Elena: Typed API boundaries cut staging rollback tickets in half.", "locator": "q1-q2-platform-retros.md#L6", "contributor": "Elena (Staff Infra)", "metrics": {"sentimentScore": 0.74}},
            {"entry_key": "ent-retro-q2", "source_key": "src-retro-q1q2", "date": "2025-06-20", "year": 2025, "month_index": 5, "summary": "Q2 retro: Shared design tokens sped up UI reviews", "raw_excerpt": "Elena: Unified theme tokens removed repetitive CSS review comments.", "locator": "q1-q2-platform-retros.md#L18", "contributor": "Elena (Staff Infra)", "metrics": {"sentimentScore": 0.7}},
            {"entry_key": "ent-retro-1", "source_key": "src-retro-q3", "date": "2025-09-18", "year": 2025, "month_index": 8, "summary": "Q3 retro: New review process felt noticeably better", "raw_excerpt": "Maya: Rotating support + the new review checklist really helped our handoffs.", "locator": "q3-review-retro.md#L14", "contributor": "Maya (Eng Lead)", "metrics": {"sentimentScore": 0.72}},
            {"entry_key": "ent-retro-2", "source_key": "src-retro-q4", "date": "2025-11-05", "year": 2025, "month_index": 10, "summary": "Q4 retro: Review process praised across contributors", "raw_excerpt": "Devon: The new review process helped reduce guesswork before merging.", "locator": "q4-review-retro.md#L9", "contributor": "Devon (Support Rotation)", "metrics": {"sentimentScore": 0.78}},
            {"entry_key": "ent-team-private", "source_key": "src-team-private", "date": "2025-10-12", "year": 2025, "month_index": 9, "summary": "Private postmortem: Internal vendor escalation & rotation fatigue", "raw_excerpt": "Private postmortem: On-call handoff needed clearer escalation boundaries.", "locator": "private-incident-postmortem.md#L4", "contributor": "On-Call Rotation", "is_private": True, "metrics": {}},
        ],
        "duplicates": [],
    },
}
