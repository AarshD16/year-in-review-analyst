# Portable Local Docker Application Setup (PostgreSQL + Redis + Django/React)

Status: Pending. Complete with real commands and verified requirements for this application.

## Supported Platforms & Prerequisites

List tested OS/CPU targets (e.g., macOS arm64 / Linux amd64 / Windows WSL2), Docker Engine + Docker Compose v2 version requirements, and optional local dev tool versions.

## Fresh Local Installation & Startup (`deploy/compose.yaml`)

Document one-command containerized startup using `.env.example` -> `.env` and launcher scripts (`./start.sh` / `docker compose -f deploy/compose.yaml up --build -d`):
- Brings up **`postgres:16-alpine`** (persistent volume + `pg_isready`), **`redis:7-alpine`** (superfast cache/session/throttle store + `redis-cli ping`), and **`app`** (compiled React + TypeScript UI + Django/DRF + Gunicorn).
- Do not rely on author-specific absolute paths, host Python `.venv`, or host `node_modules`.

## Browser Access, Health Probe & Stop Commands

Provide exact loopback URL (`http://127.0.0.1:${APP_PORT:-8000}`), `/api/health/` verification (`postgres: ok`, `redis: ok`), port customization via `APP_PORT`, and clean shutdown (`docker compose -f deploy/compose.yaml down` preserving data volumes).

## PostgreSQL & Redis Persistence, Backup & Upgrades

Document named Docker volumes (`postgres_data`, `redis_data`, `media_data`), `pg_dump` / `pg_restore` backup commands, Redis AOF persistence/flush behavior, and safe Django migration upgrades without data loss.

## Clean Relocated Portability Verification

Record clean verification from a fresh directory/environment: container build, PostgreSQL + Redis health checks, Django migrations, backend tests (including Redis cache hit + invalidation), Playwright E2E/visual/Squint-Test flows, and restart persistence. Link evidence in `docs/DELIVERY.json`.
