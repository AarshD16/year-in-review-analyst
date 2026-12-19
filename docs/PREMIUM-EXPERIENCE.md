# Premium Experience — Year-in-Review Analyst

## Visual ambition level

premium

## Core visual concept

The Swiss Archival Ledger transforms scattered annual records into a tactile, verifiable editorial dossier on Warm Parchment (`#F2EAE4`) with Espresso Ink (`#1C1815`), Earthy Olive Moss (`#6B6B49`), and Verdigris Teal (`#258185`) focal actions—treating every finding as a cited archival slip and every privacy choice as a physical redaction shutter.

## Visual identity statement

An expressive, grounded-craft analytical workspace that rejects generic dark SaaS cards in favor of Swiss-editorial typographic tension (strictly 3 fonts: `Mango Grotesque` display + `Creme Espana` script accents + `Space Grotesk` tabular-nums prose), exposed `1px` Sand hairlines (`#D1C3B8`), `0.875rem` sculpted-modern surfaces, 4 mascot-illustrated Shareable Story poster templates, and causal motion choreography.

## Navigation signature

`r-masthead-nav` fuses `animmaster-navigation-menus-20` (push-down GSAP `expo.inOut` Dossier Switcher drawer), `rb-pill-nav` (3-act chapter navigation rail), and `uiverse-dull-dolphin-3` (mechanical SVG stroke-trace Private/Share-Safe mode toggle).

## Typography signature

`r-hero-chronicle` (`animmaster-text-animations-15` redaction bar-wipe H1 + `rb-text-type` live audit ticker) and `r-findings-header` (`animmaster-text-animations-17` masked line-rise + `rb-text-loop` propagation ribbon) establish dramatic `>= 3.2x` editorial display contrast paired with `tabular-nums` monospace citations.

## Composition signature

Three distinct spatial topologies across the 3 acts (`swiss-architectural-grid` on `chronicle-ledger`, `editorial-scroll-narrative` on `evidence-and-plan`, and reverse-out Warm Charcoal `focal-stage-flow` on `privacy-story-vault`), anchored by `animmaster-hover-effects-20` stepped physical file folders and `rb-refine-frame` asymmetric findings cells.

## Motion signature

Causal forensic motion grammar (`power4.out` editorial line-rises, `expo.inOut` structural drawers and polygon redaction shutters, `back.out(1.7)` tactile folder lifts) where user revisions propagate visibly through `rb-code-slots` -> `rb-thought-line` -> `rb-refine-frame` -> `bklit-composed-chart` & `rb-counter` -> `vui-gooey-text-reveal`.

## State signature

Intentional designed states across `r-intake-states` (`uiverse-grumpy-turtle-41` + `rb-stepper`), `r-findings-bento` (`rb-refine-frame` `refining -> complete` shimmer), and `r-qa-revision-lab` (`rb-thought-line` reasoning trace) with calm high-contrast error recovery banners.

## Background/atmosphere decision

`r-contour-ambient` adapts `animmaster-background-animations-5` into low-contrast Perlin topographic contour hairlines (`#6B6B49` / `#D1C3B8` at 14% opacity) strictly recessed on `background` behind `chronicle-ledger`, leaving dense reading and form zones completely calm.

## Transition decision

`r-vault-shutter-hero` fuses `animmaster-hero-animations-13` horizontal polygon shutter sweeps with `animmaster-text-animations-07` dual-rate character dissolve to visually redact private passages and derived figures when switching into the Shareable Story Vault.

## Selected visual-signature components

- `animmaster-navigation-menus-20` + `rb-pill-nav` + `uiverse-dull-dolphin-3` (`r-masthead-nav`)
- `animmaster-text-animations-15` + `rb-text-type` (`r-hero-chronicle`)
- `animmaster-background-animations-5` (`r-contour-ambient`)
- `animmaster-hover-effects-20` + `vui-verse-cards` (`r-source-folders`)
- `animmaster-text-animations-17` + `rb-text-loop` (`r-findings-header`)
- `bklit-composed-chart` + `animmaster-navigation-menus-02` + `bklit-profit-loss-line` + `rb-counter` (`r-evidence-timeline`)
- `rb-refine-frame` + `bklit-ring-chart` + `vui-faq-accordion` (`r-findings-bento`)
- `rb-thought-line` + `rb-code-slots` + `vui-gooey-text-reveal` (`r-qa-revision-lab`)
- `animmaster-hero-animations-13` + `animmaster-text-animations-07` (`r-vault-shutter-hero`)

## Rejected signature components and reasons

- `animmaster-sliders-23` (OrbitalImageCarousel): Circular photo-ring rotation makes side-by-side chronological task/rate comparison harder to scan than a linear `bklit-composed-chart` timeline with a blooming `animmaster-navigation-menus-02` control card.
- `animmaster-3d-animation-17` (SculpturalChairShowcase): Heavy Three.js GLTF staging adds unnecessary GPU cost and dark visual weight that conflicts with Warm Parchment data legibility.

## Operational surfaces intentionally kept calm

File drop/paste forms (`r-intake-forms`), duplicate resolution controls, Q&A message threads, editable Next-Year Plan action rows, and the recipient-copy inspection modal (`r-story-preview-modal`) remain zero-motion, high-contrast surfaces for effortless reading and editing.

## Mobile adaptation strategy

At `<768px` (`390px` viewport), multi-column asymmetric grids stack into single-column editorial sections, stepped file folders expand into full-width touch-friendly index cards, and the push-down dossier drawer adapts to `70vh` with full keyboard and touch parity.

## Reduced-motion adaptation

`prefers-reduced-motion: reduce` disables GSAP bar-wipes, polygon shutters, character dissolves, and Canvas 2D contour animation loops, settling all text and redacted badges immediately within `<= 150ms`.

## Performance constraints

All GSAP timelines use GPU-composited `transform`, `opacity`, and `clip-path` inside `useGSAP()` / `gsap.context()` with explicit unmount cleanup; `ArchivalContourCanvas` pauses off-screen via `IntersectionObserver`; zero external heavy WebGL/GLTF bundles.

## Why this design should feel memorable

The redaction-bar headline reveal, stepped physical file folders fanning cited evidence slips, live causal propagation trace when a user challenges a metric, and polygon-shutter privacy purge turn abstract annual analytics into a tangible, trustworthy archival craft experience.

## Creative concept development

Synthesized from parallel scouting across all 5 `Design_components` libraries and two competing Visual Director briefs (`Direction A: Orbital Dossier` vs `Direction B: The Swiss Archival Ledger`), selecting Direction B for superior analytical clarity, conflict comparison, and privacy-redaction precision.

## AnimMaster adaptation decisions

Ported 7 AnimMaster components (`navigation-menus-20`, `text-animations-15`, `background-animations-5`, `hover-effects-20`, `text-animations-17`, `navigation-menus-02`, `hero-animations-13`, `text-animations-07`) into lifecycle-safe React + TypeScript modules using Option 1 CSS tokens and replacing paid GSAP Club `SplitText` with clean React line-span wrappers.

## Motion storyboard

All 9 choreographed regions are specified in `docs/PREMIUM-REVIEW.json` (`creative_direction.motion_storyboard`) with measurable durations, easing curves, triggers, mobile behavior, `prefers-reduced-motion` parity, and unmount cleanup contracts.
