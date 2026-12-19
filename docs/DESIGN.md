# Design — Year-in-Review Analyst

## Product Character

An editorial, forensic **Swiss Archival Ledger** built on Warm Parchment (`#F2EAE4`) and Espresso Ink (`#1C1815` at 14.83:1 contrast) where scattered annual records—journals, calendars, CSVs, project logs, and retrospectives—are declassified into verifiable evidence, live-propagating revisions, and privacy-redacted stories.

## Visual Concept

**Direction B — The Swiss Archival Ledger (Editorial & Architectural Precision)** fuses tactile paper mechanics (beveled physical file folders that lift and fan citation slips, horizontal redaction-bar headline reveals, and polygon privacy shutter wipes) with disciplined 12-column hairline grids (`#D1C3B8`), tabular monospace citations, and live causal propagation across findings, charts, next-year plans, and shareable narratives.

## Color Psychology Questionnaire & Chosen 60-30-10 Palette

- **Color Psychology Record**: `docs/COLOR-PSYCHOLOGY.json` (Grounded Craft · Intuitive-Fast · Sophisticated Tones · Hybrid Signature · Complementary Pop).
- **Chosen 60-30-10 Palette Summary** (`Option 1: Psychological Anchor`, Split-Complementary, `sculpted-modern` `0.875rem` radii):
  - **60% Dominant Canvas**: Warm Parchment `--color-base-100: #F2EAE4`, `--color-base-200: #E6DAD1`, Espresso Ink `--color-base-content: #1C1815` (`14.83:1` WCAG AAA).
  - **30% Secondary Structure**: Earthy Olive Moss `--color-secondary: #6B6B49`, Sand Rule `--color-base-300: #D1C3B8`, Warm Charcoal `--color-neutral: #332F2B`.
  - **10% Focal Conversion Accent**: Deep Verdigris Teal `--color-primary: #258185` (`4.61:1` with `#FFFFFF` label), paired with Slate Indigo `--color-accent: #365D8F` for comparative evidence markers.
- **Authoritative Project Stylesheet**: `docs/design/THEME.css` (copied byte-for-byte to `frontend/src/styles/theme.css` and imported in `frontend/src/main.tsx`, recorded in `docs/COMPONENT-SELECTIONS.json` with `theme.palette_source: "psychology-questionnaire-approved"`).
- **Semantic Token Mapping**: Canvas 2D contours (`ArchivalContourCanvas`), Visx/SVG charts (`ArchivalCharts`), SVG stroke-trace switches (`uiverse-dull-dolphin-3`), and GSAP redaction bars (`animmaster-text-animations-15`) read CSS custom properties directly so every graphic harmonizes with Option 1.

## Visual Ambition

premium

## Creative Composition & Component Fusion

Rather than dropping generic dashboard cards onto a white grid, each screen composes multi-library `Design_components` fusions around a clear narrative act:
1. **Act I — Chronicle & Evidence Ledger (`/`, `chronicle-ledger`)**: Pairs a whisper-quiet Canvas 2D topographic contour field (`animmaster-background-animations-5`) behind a `swiss-architectural-grid` hero where `animmaster-text-animations-15` redaction bars uncover the annual thesis H1 alongside `rb-text-type` live audit prompts and the sole above-fold `#258185` CTA. Below the fold, `animmaster-hover-effects-20` beveled file folders fan citation slips (`vui-verse-cards`) above a 12-month `bklit-heatmap-chart` coverage strip and calm ingestion/deduplication forms.
2. **Act II — Findings, Revisions & Next-Year Plan (`/findings`, `evidence-and-plan`)**: Opens with `animmaster-text-animations-17` masked line-rise and `rb-text-loop` propagation ribbon, flowing into the Reversible Evidence Timeline (`bklit-composed-chart` + `bklit-profit-loss-line` + `rb-counter`) with a blooming `animmaster-navigation-menus-02` corner Revision Pill, `rb-refine-frame` + `bklit-ring-chart` + `vui-faq-accordion` findings ledger, `rb-thought-line` + `rb-code-slots` + `vui-gooey-text-reveal` Q&A/Revision Lab, and `bklit-gauge-chart` Next-Year Plan measures.
3. **Act III — Privacy-Safe Shareable Story Vault (`/story`, `privacy-story-vault`)**: Transitions into a reverse-out Warm Charcoal (`#332F2B`) archival chamber where `animmaster-hero-animations-13` polygon shutter wipes and `animmaster-text-animations-07` dual-rate character dissolve visually redact private passages and private-derived figures while leaving public milestones (`Nov launch`) razor-sharp for export.

## Visual Hierarchy, Scanning Patterns & Component Placement (`docs/LAYOUT-HIERARCHY.json`)

- **Screen 1 (`chronicle-ledger`)**: `swiss-architectural-grid`, primary goal: ingest & verify annual records. Single above-fold `primary-anchor` (`r-hero-chronicle`), `secondary-guide` (`r-masthead-nav`, `r-source-folders`, `r-coverage-heatmap`, `r-intake-states`), `tertiary-detail` (`r-intake-forms`), `ambient-canvas` (`r-contour-ambient`).
- **Screen 2 (`evidence-and-plan`)**: `editorial-scroll-narrative`, primary goal: inspect findings, apply revisions & edit next-year plan. Single above-fold `primary-anchor` (`r-findings-header`), `secondary-guide` (`r-evidence-timeline`, `r-findings-bento`, `r-plan-measures`), `tertiary-detail` (`r-qa-revision-lab`).
- **Screen 3 (`privacy-story-vault`)**: `focal-stage-flow`, primary goal: audit privacy redactions & export shareable story. Single above-fold `primary-anchor` (`r-vault-shutter-hero`), `tertiary-detail` (`r-story-preview-modal`).
- **Squint Test Guarantee**: Macro section padding (`>= 3.5x` internal Gestalt gaps) and exclusive above-fold `#258185` primary CTA ensure Rank 1 headline and primary action pop unmistakably under an 8px blur.

## De-Biased `Design_components` Strategy

See `docs/COMPONENT-COVERAGE.md` and `docs/COMPONENT-SELECTIONS.json` for full cross-library mapping across `animmaster`, `react-bits`, `vengeance-ui`, `bklit-ui`, and `uiverse`.

## Typography & Spatial Hierarchy

- **Display Condensed Grotesque (`Mango Grotesque`, weights 400–900)**: `H1` `clamp(3.35rem, 6.5vw, 6.25rem)`, `0.92` leading, `0.012em` tracking (`>= 3.2x` desktop body scale) for monumental editorial headlines and poster covers.
- **Expressive Script Flourish (`Creme Espana`, weight 400)**: Editorial signature kickers (`Archival Edition`, `verified & personal`) and shareable story sign-offs—never used for body prose.
- **UI, Prose & Tabular Numerals (`Space Grotesk`, weights 400–700, `tabular-nums`)**: All body copy (`1rem`, `1.6` leading, `52–62ch` measure), Q&A threads, forms, charts, dates, and citation tags—strictly **3 font families total** across the entire application.

## Navigation & Interactive Controls

Persistent `minimal-top-masthead` combining `animmaster-navigation-menus-20` push-down Dossier Switcher (Individual Test A / Team Test B / Blank / R1–R4 Edge Pack), `rb-pill-nav` 3-act workspace rail, and `uiverse-dull-dolphin-3` mechanical Private/Share-Safe mode toggle.

## Signature Moments & Multi-Component Fusions

1. **Redaction-Bar Thesis Declassification** (`animmaster-text-animations-15` + `rb-text-type`)
2. **Stepped Beveled Archival Folder Archive** (`animmaster-hover-effects-20` + `vui-verse-cards`)
3. **Reversible Evidence Timeline & Blooming Revision Card** (`bklit-composed-chart` + `animmaster-navigation-menus-02` + `bklit-profit-loss-line` + `rb-counter`)
4. **Live Causal Propagation & Privacy Redaction Shutter** (`rb-thought-line` + `rb-code-slots` + `rb-refine-frame` + `animmaster-hero-animations-13` + `animmaster-text-animations-07`)

## Atmosphere, Reactive Surfaces & Transitions

Subtle Canvas 2D Perlin contour hairlines (`#6B6B49` at 14% opacity) on `#F2EAE4` Warm Parchment, zero continuous motion behind dense Q&A threads or editable plan tables, and crisp `power4.out` / `expo.inOut` transitions.

## Designed States (Loading, Empty, Error, Completion)

- **Empty**: Warm archival dossier prompt with one-click fixture loaders (Test A, Test B, R1–R4 Edge Pack) and drag-and-drop intake.
- **Loading**: `uiverse-grumpy-turtle-41` tactile indicator paired with `rb-stepper` 3-stage parsing/deduplication trace.
- **Error / Partial Failure**: Calm high-contrast `#85241D` banner listing unreadable files while keeping valid records active.
- **Completion / Revised**: `rb-refine-frame` shimmer-to-complete + `rb-thought-line` causal audit trail.

## Justified Primitives & Fallbacks

- `r-intake-forms` and `r-story-preview-modal` use clean semantic Tailwind/custom controls to guarantee effortless keyboard/screen-reader accessibility for file ingestion, duplicate resolution, and recipient-copy export inspection.

## Creative Direction & Signature Candidate Comparison

Selected **Direction B — The Swiss Archival Ledger** over **Direction A — Orbital Dossier & Redaction Lens** because chronological evidence verification, side-by-side conflicting-source inspection (Test B), and line-level privacy redaction (Test A5) read far more clearly on an exposed architectural grid than a rotating circular carousel. Inspected 5 signature candidates in `docs/PREMIUM-REVIEW.json` (`animmaster-text-animations-15`, `animmaster-hover-effects-20`, `animmaster-navigation-menus-20`, `animmaster-hero-animations-13`, and rejected `animmaster-sliders-23`).

## Motion Storyboard

Defined in full in `docs/PREMIUM-REVIEW.json` (`creative_direction.motion_storyboard`) with measurable durations (`0.32s–0.75s`), easing curves (`power4.out`, `expo.inOut`, `back.out(1.7)`), `useGSAP()` / `gsap.context()` cleanup, mobile fallbacks, and `prefers-reduced-motion` instant swaps.

## Responsive, Reduced-Motion & Performance Strategy

- Desktop (`1440px`) 12-column asymmetric grid collapses cleanly at `<768px` (`390px` mobile) into single-column stacked drawers with touch/keyboard parity and zero horizontal overflow.
- `prefers-reduced-motion: reduce` disables bar sweeps, polygon shutters, character dissolves, and contour animation loops, rendering final legible states within `<= 150ms`.
- Canvas 2D contours pause automatically via `IntersectionObserver` when scrolled off-screen.
