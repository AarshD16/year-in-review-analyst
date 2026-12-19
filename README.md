# ALMANAK — Archival Year-in-Review Analyst

**ALMANAK** is an evidence-anchored year-in-review analyst that cross-checks tasks, calendars, project logs, and private journals with forensic honesty—and crafts privacy-redacted, mascot-illustrated Shareable Stories.

## Core Architecture

- **Frontend**: React 19 + TypeScript + Vite 6 + Tailwind CSS v4 + GSAP (`@gsap/react`)
  - **Animated Mascot Login Gate (`/login`)**: Multi-scene cross-fading atmospheric backdrop (`ArchivalContourCanvas`, GSAP floating orbs, diagonal light curtain), pointer-reactive mascot portrait, and smooth shutter transition into `/workspace`.
  - **3-Act Editorial Workspace**:
    - **01 · Chronicle Ledger**: Multi-source ingestion, duplicate merging, partial failure isolation, and 12-month coverage heatmap.
    - **02 · Findings & Plan**: Evidence-cited Q&A, leave-day normalization (`1.0` tasks/working day), team retro conflict resolution, and AI-assisted Gemini analysis.
    - **03 · Privacy Vault & Shareable Story Studio**: Strict R11 privacy boundary + 4 mascot-illustrated editorial poster templates (`Morning Chronicle`, `Studio Monitor`, `Director's Chair`, `Desk Victory`) with PNG export.
- **Backend**: Django 5.x + Django REST Framework + PostgreSQL 16 + Redis 7 (`django-redis` + `hiredis`)
  - Session authentication (`/api/auth/me/`, `/api/auth/login/`, `/api/auth/register/`, `/api/auth/logout/`) backed by Redis cache sessions and CSRF protection.
  - Deep readiness probe at `/api/health/` verifying PostgreSQL and Redis.
  - Google Generative Language Interactions API integration (`gemini-4-hydrogen`) with strict pre-prompt privacy filtering and deterministic fallback.
- **Container Stack**: Multi-stage `Dockerfile` + `deploy/compose.yaml` & `deploy/compose.production.yaml`.

## Quick Start (Vercel via GitHub)

`vercel.json` is preconfigured at the repository root (`VITE_SHOWCASE_ONLY=true` + SPA rewrites). Import `https://github.com/AarshD16/year-in-review-analyst` into Vercel and click **Deploy** with default settings. Sign in with `curator` / `almanak2025`.

## Quick Start (Docker Compose)

1. Configure local environment variables in a gitignored `.env` file (see `docs/DEPLOYMENT.md` for required keys: `DJANGO_SECRET_KEY`, `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `GEMINI_API_KEY`, `GEMINI_MODEL`).
2. Start the full stack:
   ```bash
   docker compose -f deploy/compose.yaml up -d --build
   ```
3. Open `http://127.0.0.1:8000` in your browser.
4. Sign in with the seeded **Demo Curator** credentials:
   - **Username**: `curator`
   - **Password**: `almanak2025`
   *(Or click **Fill Demo Credentials** / **Create Account** directly on the login screen.)*

## Running Tests

- **Django Backend Suite** (inside Docker):
  ```bash
  docker compose -f deploy/compose.yaml exec -T app python manage.py test -v 2
  ```
- **Playwright End-to-End & Visual Verification**:
  ```bash
  BASE_URL=http://127.0.0.1:8000 node tests/e2e/frontend-preview.spec.mjs
  ```
