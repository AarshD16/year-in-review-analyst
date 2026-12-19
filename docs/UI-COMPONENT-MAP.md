# UI Component Map — Year-in-Review Analyst

Every screen and active region in `docs/COMPONENT-SELECTIONS.json` is mapped below to its implemented React + TypeScript file and ported `Design_components` sources.

| Screen | Region ID | Primary Component | Fused Components | Implemented File |
| --- | --- | --- | --- | --- |
| `chronicle-ledger` | `r-masthead-nav` | `animmaster-navigation-menus-20` | `rb-pill-nav`, `uiverse-dull-dolphin-3` | `frontend/src/components/ported/DossierMastheadDrawer.tsx` |
| `chronicle-ledger` | `r-hero-chronicle` | `animmaster-text-animations-15` | `rb-text-type` | `frontend/src/components/ported/RedactionRevealHeadline.tsx`, `frontend/src/components/ported/FindingsMotionKit.tsx` |
| `chronicle-ledger` | `r-contour-ambient` | `animmaster-background-animations-5` | — | `frontend/src/components/ported/ArchivalContourCanvas.tsx` |
| `chronicle-ledger` | `r-source-folders` | `animmaster-hover-effects-20` | `vui-verse-cards` | `frontend/src/components/ported/ArchivalFolderGrid.tsx` |
| `chronicle-ledger` | `r-coverage-heatmap` | `bklit-heatmap-chart` | — | `frontend/src/components/ported/ArchivalCharts.tsx` |
| `chronicle-ledger` | `r-intake-states` | `uiverse-grumpy-turtle-41` | `rb-stepper` | `frontend/src/components/ported/FindingsMotionKit.tsx` |
| `chronicle-ledger` | `r-intake-forms` | Custom semantic form (justified) | — | `frontend/src/screens/ChronicleLedgerScreen.tsx` |
| `evidence-and-plan` | `r-findings-header` | `animmaster-text-animations-17` | `rb-text-loop` | `frontend/src/components/ported/FindingsMotionKit.tsx` |
| `evidence-and-plan` | `r-evidence-timeline` | `bklit-composed-chart` | `animmaster-navigation-menus-02`, `bklit-profit-loss-line`, `rb-counter` | `frontend/src/components/ported/ArchivalCharts.tsx`, `frontend/src/components/ported/RevisionControlPill.tsx`, `frontend/src/components/ported/FindingsMotionKit.tsx` |
| `evidence-and-plan` | `r-findings-bento` | `rb-refine-frame` | `bklit-ring-chart`, `vui-faq-accordion` | `frontend/src/components/ported/FindingsMotionKit.tsx`, `frontend/src/components/ported/ArchivalCharts.tsx` |
| `evidence-and-plan` | `r-qa-revision-lab` | `rb-thought-line` | `rb-code-slots`, `vui-gooey-text-reveal` | `frontend/src/components/ported/FindingsMotionKit.tsx` |
| `evidence-and-plan` | `r-plan-measures` | `bklit-gauge-chart` | — | `frontend/src/components/ported/ArchivalCharts.tsx` |
| `privacy-story-vault` | `r-vault-shutter-hero` | `animmaster-hero-animations-13` | `animmaster-text-animations-07` | `frontend/src/components/ported/PrivacyRedactionVaultStage.tsx` |
| `privacy-story-vault` | `r-story-preview-modal` | Custom modal (justified) | — | `frontend/src/screens/PrivacyStoryVaultScreen.tsx` |
