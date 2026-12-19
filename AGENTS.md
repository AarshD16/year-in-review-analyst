# Antigravity Project Instructions

Follow current user instructions first, then this `AGENTS.md`, `docs/`, `.office-factory/` policies/configs/skills, and finally historical context. Historical memory never overrides current project documents.

## 1. De-Biased `Design_components` Fusion, Custom Project Palette & Core Stack

- **Unconventional `Design_components` Recombination**: Read `.office-factory/quality/component-source-policy.md`, `.office-factory/factory.config.yaml`, matching project profile, and assumption policy before planning. Search `.office-factory/design-system/components/registry.json` using seeded diversity and lateral discovery (`python3 .office-factory/scripts/search-components.py --explore --lateral --seed <project-slug>` and `--fusion-pack --seed <project-slug>`) across **AnimMaster**, **React Bits**, **Bklit UI**, **Vengeance UI**, and **Uiverse**. Repurpose mechanics across non-obvious categories and fuse complementary components (`fused_components`) into bespoke compositions; primitives and custom JSX are strictly justified fallbacks.
- **Color-Psychology-Driven Palette (`docs/COLOR-PSYCHOLOGY.json` & `docs/design/THEME.css`)**: Activate `color-psychology-strategist` (`.office-factory/quality/color-psychology-policy.md`) before locking colors: ask the 5-Question Color Psychology Questionnaire via `ask_question`, generate 3 tailored 60-30-10 WCAG-verified palettes with `python3 .office-factory/scripts/recommend-color-palettes.py`, ask the user to choose via `ask_question`, and apply `--apply-index <0|1|2>` to compile `docs/design/THEME.css`, `docs/COLOR-PSYCHOLOGY.json`, and `theme.palette_source: "psychology-questionnaire-approved"` in `docs/COMPONENT-SELECTIONS.json`. Import an exact copy into `frontend/` and harmonize all CSS, SVG, charts, Canvas, Three.js materials, and GLSL numeric uniforms.
- **Mandatory High-Speed Full-Stack & Container Architecture**:
  - Backend **MUST** use **Django 5.x + Django REST Framework** with **PostgreSQL 16+** (`psycopg` v3 connection pooling) and **Redis 7+** (`django-redis` + `hiredis` sub-millisecond read-through caching with `transaction.on_commit` write invalidation, sessions, throttling, and locks) in **BOTH `local` and `production`**, plus a `/api/health/` readiness probe verifying both PostgreSQL and Redis.
  - Package and run via multi-stage **Docker + Docker Compose** (`.office-factory/templates/docker/` -> `Dockerfile`, `deploy/compose.yaml`, `deploy/compose.production.yaml`) so the exact locally verified container image runs directly in production without rebuilding.
  - Default frontend is **React + TypeScript + Tailwind + semantic project theme tokens**. Infer safe reversible details into `docs/ASSUMPTIONS.md`; never silently infer delivery mode, user color palette, payments, destructive behavior, authorization, or production secrets.

## 2. Antigravity Workflow, Multimodal Vision & Skill Synergy

- **Visual Hierarchy & Component Placement (`docs/LAYOUT-HIERARCHY.json`)**: Follow `.office-factory/quality/visual-hierarchy-policy.md` and `spatial-hierarchy-architect`: assign every screen a `scanning_pattern` (`z-pattern`, `f-pattern`, `focal-stage-flow`), **exactly ONE `primary-anchor` per above-fold viewport** coupled to the **10% Focal CTA (`--color-primary`)** and generous isolating negative space, an explicit **1st → 2nd → 3rd `eye_path_sequence`**, and 4-tier `focal_rank` + `z_depth_layer` (`primary-anchor`, `secondary-guide`, `tertiary-detail`, `ambient-canvas`). Validate with `python3 .office-factory/scripts/plan-layout-hierarchy.py --validate` before coding and pass the **Squint Test** before release.
- **Auto-Discovered Skills**: `.agents/skills.json` registers `.office-factory/skills` (`project-orchestrator`, `color-psychology-strategist`, `spatial-hierarchy-architect`, `product-specification`, `component-librarian`, `visual-director`, `ui-composer`, `component-port-adapter`, `gsap-ui-motion`, `django-backend`, `playwright-qa`, `release-review`). Combine them with installed craft skills (`design-taste-frontend`, `high-end-visual-design`, `gsap-react`, `gsap-scrolltrigger`, `gsap-performance`, `web-design-guidelines`).
- **Multimodal Inspection (`read_file`)**:
  - Visually inspect shortlisted 5-frame motion contact sheets (`.office-factory/design-system/components/reference-previews/*.jpg`) via `read_file` alongside canonical source code before choosing or fusing signatures.
  - Visually inspect authentic Playwright desktop/mobile/state captures (`docs/qa/screenshots/*.png`) via `read_file` during QA and Release Review.
- **Automatic Multi-Agent Orchestration (`run_workflow` + `define_subagent` / `invoke_subagent`)**:
  - Operate automatically as the **Lead Project Orchestrator** (`project-orchestrator` skill): use `ask_question` for user intake/approvals and `update_steps` for live gate progress.
  - Use `run_workflow` with the built-in parallel orchestration scripts in `.office-factory/scripts/workflows/`:
    1. `parallel_explore_directions.py` — Parallel regional `Design_components` scouts + 2 independent `Visual Director` agents generating competing visual directions.
    2. `parallel_port_components.py` — Concurrent React + TypeScript porting when adapting >= 2 `Design_components` sources into `frontend/src/components/ported/`.
    3. `independent_release_audit.py` — Parallel 3-angle unbiased multimodal Visual/Hierarchy, Fusion/Motion, and Django/Postgres/Redis/Docker release review.
  - Use `define_subagent` / `invoke_subagent` (guided by `.office-factory/agents/*.md`) for single-specialist tasks (`django-backend` modules after frontend approval, `playwright-qa` verification) so primary orchestrator context stays sharp.

## 3. Gated Lifecycle & Traceability

Read `PRODUCT`, `DESIGN`, `ARCHITECTURE`, `ASSUMPTIONS`, and `IMPLEMENTATION` in `docs/`. Do not start frontend coding before Component Librarian exploration, Visual Director custom-palette & fusion design, `docs/COMPONENT-SELECTIONS.json`, Component Coverage Gate, Premium Experience Gate, and Visual Design Gate pass (`python3 .office-factory/scripts/validate-project-component-usage.py --phase plan`).

- Track primary `component_id` and multi-component `fused_components` in `docs/COMPONENT-SELECTIONS.json`. Canonical `.office-factory` source is **read-only**; stage via `install-library-component.py` and port/fuse inside `frontend/`. A staged `vendor-reference/` tree is not implemented.

## 4. Creative Direction Without Template Bias

Default `visual_ambition: premium`. Follow `.office-factory/quality/visual-ambition-policy.md` and `.office-factory/quality/creative-direction-policy.md`: design spatial topology around the actual website/product (never forcing generic admin cards onto creative websites), compare **two distinct visual directions**, inspect at least **two distinct signature source candidates** (`signature_candidates` across any `Design_components` library, or `animmaster_candidates`) + `fusion_recipes`, and author a measurable `motion_storyboard` in `docs/PREMIUM-REVIEW.json` with mobile, keyboard, `prefers-reduced-motion`, and unmount cleanup guarantees.

## 5. Delivery Branches & Release Verification

Confirm **Local-only vs Production** (`docs/DELIVERY.json` + `.office-factory/quality/delivery-workflow-policy.md`):
- **Local-only**: Containerized Docker Compose setup (`deploy/compose.yaml` with `app` + `postgres:16-alpine` + `redis:7-alpine`), portable launchers, locked dependencies, relative/configurable paths, completed `docs/LOCAL-RUN.md`, and clean relocated verification.
- **Production**: **Frontend-first** preview with mocked API contracts (`--phase frontend-review`) -> **explicit user visual approval BEFORE creating Django backend code** (`validate-delivery.py --phase backend-start`) -> Django + PostgreSQL + Redis integration -> local multi-stage Docker runtime verification -> completed `docs/DEPLOYMENT.md` -> **final manual approval bound to that immutable `sha256` image** -> direct execution via `deploy/compose.production.yaml` (`validate-delivery.py --phase deploy`).

Before release run `python3 .office-factory/scripts/validate-project-component-usage.py --phase release`. Done requires valid Django migrations/tests, clean frontend build, critical Playwright E2E flows, designed states, authentic `docs/qa/screenshots/` evidence, and independent multimodal release approval.
