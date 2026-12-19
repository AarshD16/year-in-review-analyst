# Production Docker Promotion & Runbook — Year-in-Review Analyst

Status: Ready for Final Complete-Application Approval

## 1. Host Prerequisites & Target Container Platform

- **Tested Target Platform**: `linux/arm64` (Apple Silicon / ARM64 Linux host compatible; multi-arch `linux/amd64` supported via `docker buildx build --platform linux/amd64`).
- **Required Software**: Docker Engine 24+ and Docker Compose v2+.
- **Minimum Sizing**: 2 vCPU, 2 GB RAM, 10 GB persistent volume storage (`app` + `postgres:16-alpine` + `redis:7-alpine`).
- **Firewall**: Expose only reverse proxy ports `80/443`; bind `deploy/compose.production.yaml` `app` service to `127.0.0.1:8000` behind TLS termination.

## 2. Locally Verified Immutable Release

- **Immutable Image ID (`deploy-app`)**: `sha256:a7449431838209c037ed6c93ef0d47dd411fb199de7000d94708d6bb52247b94` (`linux/arm64`)
- **Stack Architecture**:
  - `app`: Multi-stage `Dockerfile` (`node:22-alpine` frontend build + `python:3.12-slim` Django 5.x + DRF + Gunicorn 4 workers + WhiteNoise)
  - `db`: `postgres:16-alpine` (`psycopg` v3 pooled connections, `CONN_MAX_AGE=60`)
  - `redis`: `redis:7-alpine` (`django-redis` + `hiredis` read-through cache, `transaction.on_commit` invalidation, sessions, throttling, locks)
- **Verified Checks**: See `docs/qa/DOCKER-VERIFICATION.md` (`/api/health/` returning `200`, 6/6 Django tests, Playwright E2E & visual/motion/Squint-Test QA, restart persistence).

## 3. Image Transfer & Zero-Rebuild Promotion

- **Registry Promotion**:
  ```sh
  docker tag deploy-app <registry>/year-in-review-analyst:1.0.0
  docker push <registry>/year-in-review-analyst:1.0.0
  # Record the pushed repo@sha256:<digest> and set APP_IMAGE_DIGEST in .env.production
  ```
- **Offline Host Transfer**:
  ```sh
  docker save deploy-app -o yira-image.tar && sha256sum yira-image.tar
  # On target host:
  sha256sum -c yira-image.tar.sha256 && docker load -i yira-image.tar
  ```
- `deploy/compose.production.yaml` has **zero `build:` block** and pins `image: ${APP_IMAGE_DIGEST:?}` directly.

## 4. Production Environment, PostgreSQL & Redis Persistence

Create `.env.production` (`chmod 600 .env.production`) with externalized secrets (never baked into the image):
- `DJANGO_DEBUG=False`
- `DJANGO_SECRET_KEY=<64-char-random-secret>`
- `DJANGO_ALLOWED_HOSTS=<your-domain>`
- `CSRF_TRUSTED_ORIGINS=https://<your-domain>`
- `POSTGRES_DB=yira_db`, `POSTGRES_USER=yira_user`, `POSTGRES_PASSWORD=<strong-password>`
- `DATABASE_URL=postgresql://yira_user:<strong-password>@db:5432/yira_db`
- `REDIS_URL=redis://redis:6379/0`
- `GEMINI_API_KEY=<your-google-api-key>`
- `GEMINI_MODEL=gemini-4-hydrogen`
- `GEMINI_INTERACTIONS_URL=https://generativelanguage.googleapis.com/v1beta/interactions`
- `APP_IMAGE_DIGEST=sha256:a7449431838209c037ed6c93ef0d47dd411fb199de7000d94708d6bb52247b94` (or pushed `repo@sha256:...`)

Persistent named Docker volumes: `postgres_prod_data`, `redis_prod_data`, `media_prod_data`.

## 5. Reviewed Migration & Startup Plan

```sh
# 1. Pre-migration backup (if upgrading an existing database)
docker compose -f deploy/compose.production.yaml exec -T db pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" > backup-pre-migrate.sql

# 2. Review pending migrations
docker compose -f deploy/compose.production.yaml run --rm app python manage.py migrate --plan

# 3. Apply migrations & seed initial showcase workspaces idempotently
docker compose -f deploy/compose.production.yaml run --rm app python manage.py migrate --noinput
docker compose -f deploy/compose.production.yaml run --rm app python manage.py seed_showcase

# 4. Launch production stack
docker compose -f deploy/compose.production.yaml up -d
```

## 6. Reverse Proxy, TLS & Live Health Verification

- Terminate TLS 1.2/1.3 at Caddy or Nginx forwarding `https://<your-domain>` -> `http://127.0.0.1:8000` with `X-Forwarded-Proto https`.
- Verify live health & smoke endpoints:
  ```sh
  curl -fsS http://127.0.0.1:8000/api/health/
  # Expected: {"status": "ok", "postgres": "ok", "redis": "ok"}
  curl -fsS http://127.0.0.1:8000/api/reviews/showcase-2025/ | head -c 200
  ```

## 7. Operations, Backup/Restore & Instant Rollback

- **Logs**: `docker compose -f deploy/compose.production.yaml logs -f app`
- **Backup & Restore**:
  ```sh
  docker compose -f deploy/compose.production.yaml exec -T db pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" | gzip > yira-$(date +%F).sql.gz
  gunzip -c yira-YYYY-MM-DD.sql.gz | docker compose -f deploy/compose.production.yaml exec -T db psql -U "$POSTGRES_USER" "$POSTGRES_DB"
  ```
- **Rollback**: Update `APP_IMAGE_DIGEST` in `.env.production` to the prior verified `sha256` digest and run `docker compose -f deploy/compose.production.yaml up -d` (restore pre-migration `pg_dump` if rolling back across destructive schema changes).

## 8. Approvals & Deploy Gate

- Frontend Visual Approval: Recorded in `docs/approvals/frontend-approval.md`.
- Complete-Application Approval: Pending explicit user confirmation bound to `sha256:a7449431838209c037ed6c93ef0d47dd411fb199de7000d94708d6bb52247b94` before running `python3 .office-factory/scripts/validate-delivery.py --phase deploy`.
