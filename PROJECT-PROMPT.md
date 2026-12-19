# Project Goal

**Year-in-Review Analyst**

*Product requirements document, version 1.0 — PromptWars warm-up challenge*

Help a person or team make sense of a year of scattered records. The user should leave with a reflection they can verify and correct, a realistic plan for the following year and a story they feel comfortable sharing.

**Target Audience**

**Individual** — A person can combine journal entries, calendar events and activity records to explore a question such as “When did I have the most energy for learning?”

**Team** — A team representative can combine project logs and retrospectives to ask “What changed after we started rotating support duties?” The review distinguishes team outcomes from comments made by one contributor.

**Features**

- Import notes and files, resolve duplicates and check date coverage.
- Identify patterns, turning points and blind spots with traceable evidence.
- Answer follow-up questions and revise disputed findings.
- Build an editable plan for the following year.
- Preview and share a story that excludes private information.

**User Flows**

1. Choose whose year to review and provide the available records.
2. Check what the analyst could read, which periods are covered and what is missing.
3. Explore patterns, turning points and blind spots. Inspect the evidence behind a finding.
4. Ask a follow-up question, add context or challenge a conclusion. See what changes.
5. Turn accepted findings into feasible actions and decide when to review progress.
6. Choose what may be shared, preview the story and take away a shareable copy.

**Scope Boundaries**

Generative AI must interpret the records, connect evidence and revise its reasoning when the user supplies context. Each step uses the same review. A correction that changes a finding must also reach the plan and the story.

The brief leaves file formats, screen layouts and delivery methods open. Separate accounts for teammates, live service connections, public profiles, daily tracking and universal performance scores fall outside this release.

**Product Requirements**

**Collect records and establish coverage**

The review starts with the material the user has. A single useful note can support a limited reflection. A full year of records is unnecessary.

**R1 — Establish the review context**

Let the user identify the review year and whether the records describe an individual or a team. If the material spans multiple years, identify what belongs to the selected year. Use earlier records for comparison only when the user includes them as context.

**R2 — Accept different kinds of evidence**

Allow users to paste notes and provide files. Support journal entries, calendar exports, expense or activity CSVs, project logs and retrospectives. A user can combine sources or proceed with one. Explain which material the application can use before analysis.

Preserve a way to locate each item in its original source. A calendar entry needs an event and date. A transaction needs a file and row. A journal observation needs a dated passage or another recognisable excerpt.

**R3 — Resolve uncertainty before drawing conclusions**

**Ambiguous records** — Ask for clarification when a date, unit or field changes the result. Keep unresolved material out of calculations that require that information. An undated note can still supply context.

**Duplicates** — Avoid counting repeated imports twice. Let the user resolve possible duplicates when two similar entries could represent distinct events.

**Partial failures** — Identify unreadable or excluded inputs and explain how to continue. Keep usable material available. If nothing can be analysed, ask for a readable record and explain why the review cannot proceed.

**R4 — Show what the review covers**

Identify included sources, usable dates, gaps and exclusions. Let users add, correct, remove or mark material private. When inputs change, refresh affected conclusions or identify them as outdated until recalculated.

**Acceptance example**

A user supplies April–June notes twice, an unreadable file and one undated reflection. The review counts the dated notes once, reports the failed file and keeps the undated reflection out of monthly totals. July through December remain unknown.

**Explain findings and handle disagreement**

**R5 — Interpret the year**

Generative AI should connect relevant records across sources and explain why a finding matters to the user. Look for each type below. If the evidence cannot support one, say what is missing instead of filling the gap with speculation.

**Pattern** — Describe a repeated observation and its frequency. For example, four of six weekly retrospectives mention delays while waiting for approvals.

**Turning point** — Identify a dated change and compare what happened before and after it. Explain whether the change lasted and whether both periods have comparable records.

**Blind spot** — Surface a possible mismatch between a stated goal and recorded behaviour. Ask whether unrecorded activity could explain it. Avoid assigning motives.

**R6 — Make every finding verifiable**

For each factual claim, identify the relevant dates and let the user inspect the specific supporting records. For a total or comparison, show the measure, the time period, the underlying counts and any exclusions. Explain conflicting evidence alongside the claim.

Separate observations from interpretations. A calendar can show scheduled time. It cannot establish attendance or exhaustion by itself. If records cover only two months, qualify any ranking as applying to those months.

**R7 — Answer questions in context**

Accept free-form questions about the year and follow-ups such as “Was that also true in May?” Carry forward the relevant topic and time period. Give a direct answer with evidence, ask for clarification or explain what additional information would help.

**R8 — Let the user change the interpretation**

Let users dispute a conclusion, supply context, revise its wording or dismiss it. Identify user-provided context separately from original records. Explain what changed and why. Where disagreement remains, preserve the uncertainty and let the user exclude the finding.

Carry the revision into later answers, recommendations and new stories. Preserve unrelated findings. A dismissed conclusion must stay excluded unless the user restores it.

**Acceptance example**

Asked which month felt most draining, the analyst identifies the busiest recorded month but says that energy levels are unknown. After the user adds a journal passage, the answer cites it and limits the interpretation to the period it describes.

**Plan the next year and share the review**

**R9 — Build a realistic plan**

Use findings the user accepts to propose a manageable set of priorities for the following year. Ask about constraints when feasibility depends on missing information. When evidence is limited, suggest a small experiment and explain what it could reveal.

**Each action includes** — The finding behind it, a concrete first step, a schedule or target date, an observable measure of progress and a date to reconsider the action. For a team, let the user identify who will take responsibility.

**User control** — Let users edit, remove or reprioritise actions. Preserve their changes when unrelated evidence changes. Flag actions whose original justification no longer holds and allow the user to revise or keep them as personal goals.

**Example** — If repeated review delays held up releases, try assigning a reviewer at the start of each project in January. At month-end, compare the time spent waiting for reviews with the previous comparable month.

**R10 — Create a story someone else can understand**

Generate a coherent account of the selected year, including meaningful events, changes, lessons and an optional look ahead. Respect the user’s interpretation and the limits of the evidence. Let the user select highlights, revise wording and preview the complete result before explicitly choosing to share or export it.

**R11 — Respect privacy throughout sharing**

In this PRD, private means available to the owner for reflection and excluded from sharing. Removing a record also excludes it from the analysis. Let users mark a source, an individual entry or a finding private and change that decision before sharing.

Recheck the story after any change. Omit private passages, names, source references and indirect disclosures. Recalculate summaries using only shareable evidence. If a claim depends on private context or becomes misleading without it, leave it out.

The recipient receives only the approved story. If nothing remains, explain why and let the user choose other material. Do not share automatically or imply that copies already sent can be recalled.

**Acceptance example**

A private note explains a missed deadline. The shared story omits both the note and its explanation. A later milestone can remain if a separate, shareable project log supports it.

**End-to-End Acceptance Tests**

Use the fictional records below to check that the same evidence, corrections and privacy choices carry through the entire experience. The figures are test inputs, not product targets.

**Test A — A correction changes the plan**

**Inputs** — A project log shows 20 completed tasks in September and 10 in October. The working calendar lists 20 weekdays in each month. An October 23 journal entry says “Late calls left me exhausted.” A separate project log records a successful November launch.

**A1   Initial review** — The analyst reports a 50% drop in monthly completions and cites both totals. It avoids inferring lower efficiency from the raw counts. It identifies November’s launch as a milestone.

**A2   Follow-up** — Ask “Was October my most draining month?” The answer points to the October 23 entry and explains that one account cannot establish a year-wide ranking.

**A3   Correction** — Add that ten October weekdays were leave days with no work. Ask “What about per working day?” The revised comparison shows 20 ÷ 20 and 10 ÷ 10, both one task per working day. The original monthly totals remain intact.

**A4   Plan** — No recommendation assumes slower work. If the user wants to address late calls, the analyst proposes a time-limited trial, such as moving one recurring call earlier and checking weekly energy notes after four weeks.

**A5   Sharing** — Mark the journal and leave explanation private. A newly generated story omits exhaustion, leave, derived working-day figures and any revealing plan details. The November launch remains. Inspect the actual shared copy as well as the preview.

**Test B — A team finds conflicting evidence**

Two retrospectives say a new review process helped. The project log shows no change in average approval time. The analyst reports both results, identifies the different measures and asks what improved. A team clarification about clearer feedback updates the lesson without claiming faster approvals.

**Release decision**

Pass when both journeys work with user-supplied records and the edge cases in R1–R11 are handled. A fabricated citation, a private disclosure or a rejected claim returning in the plan or story blocks release. Repeat with changed inputs to confirm the findings change with the evidence.

*Source: Google for Developers PromptWars, “Year-in-Review Analyst” challenge supplied by the organiser. The acceptance tests below are proposed product checks.*

 Follow `AGENTS.md` and `.office-factory/quality/component-source-policy.md`. The goal is a truly unique, astonishing frontend built by **combining and laterally repurposing components from `Design_components`** under this project's **bespoke color palette** (`docs/design/THEME.css`), backed by an uncompromised, thoroughly tested Django + DRF backend.

## Unconventional creative direction & component fusion

Follow `.office-factory/quality/creative-direction-policy.md` and `.office-factory/quality/visual-hierarchy-policy.md`. Explore all 5 libraries in `Design_components` using seeded diversity and lateral discovery (`search-components.py --explore --lateral --seed <project-slug>` and `--fusion-pack`), visually inspect shortlisted contact sheets via `read_file` alongside source code, compare two distinct visual directions and at least two distinct signature source candidates (`signature_candidates` or `animmaster_candidates`), fuse complementary mechanics (`fused_components` / `fusion_recipes`) harmonized under `docs/design/THEME.css`, and lock the **1st → 2nd → 3rd Spatial Hierarchy & Scanning Blueprint** in `docs/LAYOUT-HIERARCHY.json` (`plan-layout-hierarchy.py`) + measurable `motion_storyboard` in `docs/PREMIUM-REVIEW.json`.

## First intake questions & delivery branches

Before planning or coding, confirm **(1) Local-only vs Production delivery mode** and **(2) run the 5-Question Color Psychology Questionnaire (`color-psychology-strategist`) to recommend 3 tailored 60-30-10 color palettes and let the user choose**, recording delivery provenance in `docs/approvals/` + `docs/DELIVERY.json` and the approved psychological palette in `docs/COLOR-PSYCHOLOGY.json` + `docs/design/THEME.css` + `docs/COMPONENT-SELECTIONS.json`. Local-only apps require portable setup, launchers, locked dependencies, and relocated clean verification. Production apps require **frontend-first preview** + **explicit user visual approval BEFORE creating Django backend code** (`validate-delivery.py --phase backend-start`), followed by Django + DRF integration, local production Docker verification, finished `docs/DEPLOYMENT.md`, and final manual approval of the immutable tested image.
