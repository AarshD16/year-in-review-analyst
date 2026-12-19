# Docker Verification Report — Year-in-Review Analyst

Status: Passed

## 1. Tested Artifact Identity

- **Image ID**: `sha256:a7449431838209c037ed6c93ef0d47dd411fb199de7000d94708d6bb52247b94`
- **Platform**: `linux/arm64`
- **Compose File**: `deploy/compose.yaml` (`app` + `postgres:16-alpine` + `redis:7-alpine`)

## 2. Executed Commands & Observed Results

| Check | Command | Observed Result |
| --- | --- | --- |
| Build & Startup | `docker compose -f deploy/compose.yaml up -d --build` | `deploy-db-1`, `deploy-redis-1`, `deploy-app-1` healthy & started |
| `/api/health/` Probe | `curl -fsS http://127.0.0.1:8000/api/health/` | `{"status": "ok", "postgres": "ok", "redis": "ok"}` (HTTP 200) |
| Migrations & Seed | `deploy/entrypoint.sh` (`migrate --noinput` + `seed_showcase`) | Applied `reviews.0001_initial` cleanly; seeded 4 workspaces (`individual-2025`, `team-2025`, `showcase-2025`, `blank-2025`) |
| Backend Tests | `docker compose -f deploy/compose.yaml exec -T app python manage.py test -v 2` | `Ran 6 tests in 0.572s — OK` (Postgres, Redis cache hit/invalidation, Acceptance Tests A & B, R1–R4, AI privacy guard) |
| AI Story Endpoint | `curl -fsS -X POST http://127.0.0.1:8000/api/reviews/showcase-2025/story/generate/` | HTTP 200 (`gemini-4-hydrogen` with graceful fallback when upstream 503) |
| Restart & Persistence | Ingested `persist-test.md` -> `docker compose -f deploy/compose.yaml restart app` -> `GET /api/reviews/blank-2025/` | `PERSISTED_SOURCES: ['persist-test.md']` confirmed from PostgreSQL |
| Integrated Playwright QA | `BASE_URL=http://127.0.0.1:8000 node tests/e2e/frontend-preview.spec.mjs` | `ALL PLAYWRIGHT E2E, ACCEPTANCE TESTS A & B, REDUCED-MOTION & SCREENSHOT CHECKS PASSED.` |
