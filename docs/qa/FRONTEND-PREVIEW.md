# Frontend Preview — Year-in-Review Analyst

Status: Ready for User Visual Approval

- **Preview URL**: `http://127.0.0.1:4173` (run via `cd frontend && npx vite preview --host 127.0.0.1 --port 4173`)
- **Delivery Mode**: `production` (Stage 1 Frontend-First Preview — `backend/` remains untouched scaffolding until explicit user visual approval).

## Simulated vs. Future Backend Behavior

- **Simulated in Preview**: Deterministic in-browser synthesis, deduplication, multi-year filtering, Q&A context carry-forward, revision propagation, Next-Year Plan updates, and privacy redaction (`frontend/src/engine/reviewEngine.ts` + `frontend/src/api/mockClient.ts`) with `localStorage` persistence.
- **Future Django + DRF + PostgreSQL + Redis Backend (Post-Approval)**: Will implement the REST endpoints documented in `docs/ARCHITECTURE.md`, PostgreSQL 16 pooled persistence, Redis 7 caching/rate-limiting, and Docker Compose multi-stage packaging.

## Verified Screenshots (`docs/qa/screenshots/`)

- `chronicle-ledger-desktop.png`, `chronicle-ledger-mobile.png`, `chronicle-ledger-empty.png`, `chronicle-ledger-loading.png`, `chronicle-ledger-error.png`
- `evidence-and-plan-desktop.png`, `evidence-and-plan-mobile.png`, `evidence-and-plan-revised.png`
- `privacy-story-vault-desktop.png`, `privacy-story-vault-mobile.png`, `privacy-story-vault-redacted.png`
- `story-template-studio-monitor.png`, `story-template-directors-chair.png`, `story-template-desk-victory.png`
- `squint-test-desktop.png`
