# Architecture — Year-in-Review Analyst

## 1. Delivery Architecture (Production Branch — Stage 1 Frontend Preview)

Per `docs/DELIVERY.json` (`mode: "production"`), delivery proceeds in two gated stages:
1. **Stage 1 (Current)**: Runnable React 19 + TypeScript + Vite + Tailwind CSS frontend preview with a DRF-compatible mock API client (`frontend/src/api/mockClient.ts`) and deterministic synthesis engine (`frontend/src/engine/reviewEngine.ts`). `backend/` remains empty scaffolding until explicit user visual approval.
2. **Stage 2 (Post-Approval)**: Django 5.x + Django REST Framework + PostgreSQL 16 (`psycopg` v3 pooled) + Redis 7 (`django-redis` + `hiredis` read-through cache with `transaction.on_commit` invalidation, sessions, throttling, locks) + multi-stage `Dockerfile` + `deploy/compose.yaml` & `deploy/compose.production.yaml`.

## 2. Frontend Module Topology

- `frontend/src/styles/theme.css`: Exact byte-for-byte copy of `docs/design/THEME.css` (Option 1: Psychological Anchor 60-30-10 tokens), imported directly from `frontend/src/main.tsx`.
- `frontend/src/types/review.ts`: Canonical domain contracts (`ReviewWorkspace`, `EvidenceSource`, `RecordEntry`, `DuplicateCandidate`, `CoverageSummary`, `Finding`, `QuestionTurn`, `RevisionEvent`, `PlanAction`, `ShareableStory`).
- `frontend/src/data/fixtures.ts`: Pre-loaded datasets for **Individual 2025 (Acceptance Test A)**, **Team 2025 (Acceptance Test B)**, **R1–R4 Edge-Case Pack**, and **Blank Workspace**.
- `frontend/src/engine/reviewEngine.ts`: Deterministic synthesis, deduplication, multi-year filtering, Q&A context carry-forward, revision propagation (A3 & Test B), plan generation & stale-justification flagging, and strict privacy-safe story recalculation (A5).
- `frontend/src/api/mockClient.ts`: Async DRF-shaped client wrapping `reviewEngine.ts` with `localStorage` persistence and simulated network latency states (`default`, `loading`, `empty`, `error`).
- `frontend/src/components/ported/`: Lifecycle-safe React + TypeScript ports and multi-component fusions from `Design_components` (`RedactionRevealHeadline`, `ArchivalContourCanvas`, `DossierMastheadDrawer`, `ArchivalFolderGrid`, `RevisionControlPill`, `PrivacyRedactionVaultStage`, `FindingsMotionKit`, `ArchivalCharts`).
- `frontend/src/screens/`: Three cohesive views (`ChronicleLedgerScreen`, `EvidenceAndPlanScreen`, `PrivacyStoryVaultScreen`) sharing the persistent Archival Workbench shell.

## 3. Planned Django + DRF API Contract (Deferred Until Frontend Approval)

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/api/health/` | `GET` | Live PostgreSQL 16 + Redis 7 readiness probe |
| `/api/reviews/` | `GET`, `POST` | List/create `ReviewWorkspace` (Individual/Team + year) |
| `/api/reviews/{id}/sources/` | `POST`, `PATCH`, `DELETE` | Ingest notes/files, toggle privacy, resolve duplicates |
| `/api/reviews/{id}/findings/` | `GET` | Synthesized Patterns, Turning Points, Blind Spots + citations |
| `/api/reviews/{id}/questions/` | `POST` | Contextual Q&A with topic/period carry-forward |
| `/api/reviews/{id}/revisions/` | `POST` | Submit user context/dispute and propagate deltas |
| `/api/reviews/{id}/plan/` | `GET`, `PATCH`, `POST` | Edit, reorder, remove, or assign Next-Year Plan actions |
| `/api/reviews/{id}/story/preview/` | `GET`, `POST` | Recalculate privacy-safe story from shareable evidence only |
| `/api/reviews/{id}/story/export/` | `POST` | Generate downloadable Markdown/HTML recipient copy |
