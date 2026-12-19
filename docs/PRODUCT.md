# Product Specification — Year-in-Review Analyst

## 1. Problem

People and teams finish each year with scattered records—journal passages, calendar exports, activity or expense CSVs, project logs, and retrospectives—that rarely live in one place or tell a coherent story on their own. Raw counts can mislead (e.g., fewer completed tasks during a month of approved leave), conflicting accounts go unexamined, and sharing reflections risks exposing private notes or indirect disclosures. Users need an analytical partner that keeps every claim traceable to original records, updates its reasoning across the entire review when corrected, turns accepted findings into a realistic plan, and strips private details before sharing.

## 2. Primary User

- **Individual**: A person combining journal entries, calendar events, and activity/expense records to answer questions such as *"When did I have the most energy for learning?"* or *"Was October my most draining month?"*
- **Team Representative**: A team lead or contributor combining project logs and retrospectives to ask *"What changed after we started rotating support duties?"*, while distinguishing team-wide outcomes from remarks made by a single contributor.

## 3. Primary Goal

Help an individual or team turn a year of scattered records (even partial or multi-year material) into:
1. A **verifiable reflection** where every pattern, turning point, and blind spot cites exact underlying dates and sources and updates transparently when challenged.
2. A **realistic next-year plan** grounded in accepted findings, complete with observable measures, first steps, and reconsideration dates.
3. A **privacy-safe shareable story** that excludes private sources, entries, findings, indirect disclosures, and private-derived calculations.

## 4. Core Workflow

1. **Establish Context & Import Records (R1–R3)**: Choose Individual or Team review, select the target review year, paste notes or upload files (`.md`, `.txt`, `.csv`, `.ics`, `.json`), inspect readable vs failed inputs, resolve possible duplicates, and clarify ambiguous fields/dates.
2. **Verify Coverage & Exclusions (R4)**: Inspect included sources, covered months/dates, gaps, undated context notes, and private vs public flags.
3. **Explore Findings & Evidence (R5–R6)**: Review synthesized Patterns, Turning Points, and Blind Spots—each separating raw observations from interpretations and linking directly to dated records, measures, and conflicting evidence.
4. **Question, Add Context & Revise (R7–R8)**: Ask free-form and contextual follow-up questions, challenge conclusions, add user-supplied context (explicitly distinguished from original records), or dismiss findings—propagating changes across later answers, the Next-Year Plan, and the Shareable Story.
5. **Build Editable Next-Year Plan (R9)**: Review and edit proposed priorities tied to accepted findings, concrete first steps, target dates, observable progress measures, reconsideration dates, and (for teams) responsible owners.
6. **Preview & Share Privacy-Safe Story (R10–R11)**: Mark sources, entries, or findings private; preview the recalculated public story; inspect the exact recipient copy; and export a shareable Markdown/HTML copy with zero private leakage.

## 5. Main Entities

- **ReviewWorkspace**: `id`, `scope` (`individual` | `team`), `review_year`, `title`, `revision_version`.
- **EvidenceSource**: `id`, `filename`, `source_type` (`journal` | `calendar` | `activity_csv` | `project_log` | `retrospective` | `user_context`), `status` (`parsed` | `partial_failure` | `unreadable`), `is_private`, `contributor_label` (for team retros).
- **RecordEntry**: `id`, `source_id`, `date` (nullable for undated context), `year`, `summary`, `raw_excerpt`, `locator` (e.g., `file:row` or `event@date`), `metrics` (tasks, hours, sentiment, approval_hours), `is_private`, `is_user_context`, `duplicate_group_id`.
- **DuplicateCandidate**: `id`, `entry_ids`, `similarity_reason`, `resolution` (`pending` | `merged_duplicate` | `kept_distinct`).
- **CoverageSummary**: `included_sources`, `covered_months`, `missing_months`, `undated_context_count`, `failed_files`, `excluded_count`.
- **Finding**: `id`, `kind` (`pattern` | `turning_point` | `blind_spot` | `milestone` | `conflict`), `title`, `observation`, `interpretation`, `confidence_note`, `citations[]`, `conflicting_evidence[]`, `status` (`active` | `revised` | `dismissed`), `is_private`, `depends_on_private`.
- **QuestionTurn**: `id`, `question`, `topic`, `period`, `answer`, `citations[]`, `clarification_needed`, `created_at`.
- **RevisionEvent**: `id`, `target_finding_id`, `user_context`, `change_summary`, `affected_regions[]`, `timestamp`.
- **PlanAction**: `id`, `finding_id`, `title`, `first_step`, `target_date`, `observable_measure`, `reconsider_date`, `owner`, `status` (`active` | `edited` | `stale_justification` | `removed`).
- **ShareableStory**: `id`, `title`, `sections[]` (events, changes, lessons, look-ahead), `redacted_items[]`, `shareable_copy_markdown`, `empty_reason`.

## 6. Functional Requirements

- **R1 — Review Context**: Identify review year and Individual vs Team scope; filter multi-year imports to the selected year while allowing explicit earlier-year comparison context.
- **R2 — Multi-Format Evidence & Source Locators**: Support pasted notes and uploaded journals, calendar exports, expense/activity CSVs, project logs, and retrospectives; preserve exact source locators (event + date, file + row, or dated excerpt).
- **R3 — Uncertainty, Duplicates & Partial Failures**: Prompt for clarification on ambiguous dates/units; prevent double-counting repeated imports while letting users resolve possible duplicates; report unreadable files clearly without blocking usable material.
- **R4 — Coverage & Recalculation**: Display covered dates, gaps, and exclusions; let users add, edit, remove, or mark material private and refresh or flag outdated conclusions.
- **R5 — Interpretive Findings**: Identify Patterns (with frequency), Turning Points (dated before/after comparison), and Blind Spots (goal-vs-behavior mismatch without motive attribution), stating missing evidence rather than speculating.
- **R6 — Verifiable Evidence & Observation/Interpretation Separation**: Cite dates, measures, counts, exclusions, and conflicting evidence on every claim; qualify partial-year rankings as applying only to covered months.
- **R7 — Contextual Q&A**: Answer free-form and follow-up questions carrying forward topic and time period.
- **R8 — User Revision & Propagation**: Let users dispute, contextualize, reword, or dismiss findings; distinguish user-provided context from original records; propagate revisions to Q&A, Plan, and Story while keeping dismissed claims excluded unless restored.
- **R9 — Realistic Editable Plan**: Propose actions (or time-limited experiments when evidence is sparse) with finding link, first step, target date, observable measure, reconsider date, and team owner; preserve user edits and flag stale justifications.
- **R10 — Coherent Shareable Story**: Generate a readable story with user highlight selection, wording edits, and full preview before explicit export/share.
- **R11 — End-to-End Privacy**: Private material stays visible for reflection but is strictly excluded from shareable stories, recalculated summaries, indirect disclosures, and private-derived metrics; warn clearly if nothing shareable remains.

## 7. Non-Functional Requirements

- Responsive desktop (`1440px`) and mobile (`390px`) layouts with zero horizontal overflow.
- WCAG AA+ contrast (`14.83:1` body ink `#1C1815` on `#F2EAE4` Warm Parchment; `4.61:1` white on `#258185` primary CTA).
- Full keyboard accessibility and `prefers-reduced-motion` parity for all animated transitions and charts.
- Deterministic, zero-hallucination citation binding in the mocked synthesis engine during frontend preview, matching the future Django + DRF API contract.

## 8. Non-Goals

- Separate user accounts or multi-user authentication for teammates.
- Live external API integrations (Google Calendar, Jira, Notion, bank feeds).
- Public user profiles, daily habit tracking, or universal productivity/performance scores.

## 9. Important Edge Cases

- Repeated import of April–June notes alongside an unreadable file and an undated reflection: counts dated notes once, surfaces failed file, excludes undated note from monthly totals, marks July–December unknown.
- Multi-year CSV/calendar import: isolates selected year unless user includes prior year for comparison.
- Empty shareable story after marking all evidence private: explains why nothing remains and lets user adjust privacy selections rather than exporting blank/leaked output.
- Dismissed finding: remains excluded across recalculations unless explicitly restored by the user.

## 10. Acceptance Criteria

- **Acceptance Test A (A1–A5)**:
  - **A1**: Sept (20 tasks / 20 weekdays), Oct (10 tasks / 20 weekdays), Oct 23 journal (*"Late calls left me exhausted."*), Nov launch -> reports 50% monthly completion drop citing 20 and 10 without inferring slower efficiency; highlights Nov launch.
  - **A2**: Follow-up *"Was October my most draining month?"* cites Oct 23 journal and notes one account cannot rank the full year.
  - **A3**: Adding *"10 October weekdays were leave days with no work"* + asking *"What about per working day?"* yields `20 ÷ 20 = 1.0` and `10 ÷ 10 = 1.0` tasks/working day while keeping monthly totals `20` and `10` intact.
  - **A4**: Plan never assumes slower work; proposes a 4-week time-limited trial moving one recurring call earlier and checking weekly energy notes.
  - **A5**: Marking Oct 23 journal and leave explanation private removes exhaustion, leave, working-day rates, and late-call plan details from BOTH the preview and exported shareable copy while preserving the November launch.
- **Acceptance Test B**:
  - Two retrospectives praising a new review process + project log showing unchanged average approval time (`18.4h` -> `18.6h`) -> reports both results, identifies the distinct measures, asks what improved, and updates the lesson on user clarification without claiming faster approvals.

## 11. Future Considerations

- Post-frontend-approval Django 5.x + DRF + PostgreSQL 16 + Redis 7 backend with persistent workspace storage, asynchronous LLM synthesis workers, and Docker Compose production deployment.
