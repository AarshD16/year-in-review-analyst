# Stage 1: Compile approved React + TypeScript + Custom Psychological THEME.css frontend
FROM node:22-alpine AS frontend-builder
WORKDIR /build/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: Production-grade Django + DRF + PostgreSQL (psycopg3) + Redis (hiredis) runtime
FROM python:3.12-slim AS app-runtime
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 curl ca-certificates \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --system appgroup && useradd --system --gid appgroup --create-home appuser

WORKDIR /app
COPY backend/requirements.txt ./requirements.txt
RUN pip install --upgrade pip && pip install -r requirements.txt

COPY backend/ ./
COPY --from=frontend-builder /build/frontend/dist ./frontend_dist
COPY deploy/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh && mkdir -p /app/staticfiles /app/media && chown -R appuser:appgroup /app

# Pre-collect static assets into the immutable image
RUN DJANGO_SECRET_KEY="build-only-collectstatic-key" \
    DATABASE_URL="postgresql://app:app@localhost:5432/app" \
    REDIS_URL="redis://localhost:6379/0" \
    python manage.py collectstatic --noinput

USER appuser
EXPOSE 8000

HEALTHCHECK --interval=10s --timeout=4s --start-period=15s --retries=5 \
    CMD curl -fsS http://127.0.0.1:8000/api/health/ || exit 1

ENTRYPOINT ["/entrypoint.sh"]
CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000", "--workers", "4", "--threads", "2", "--access-logfile", "-"]
