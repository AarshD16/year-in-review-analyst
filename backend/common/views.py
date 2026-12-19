from django.conf import settings
from django.core.cache import cache
from django.db import connection
from django.http import HttpResponse, JsonResponse
from django.utils.decorators import method_decorator
from django.views import View
from django.views.decorators.csrf import ensure_csrf_cookie
from django_redis import get_redis_connection


class HealthCheckView(View):
    """Deep readiness probe verifying live PostgreSQL 16 and Redis 7 connectivity."""

    def get(self, request):
        pg_status = "ok"
        redis_status = "ok"
        http_status = 200

        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1;")
                cursor.fetchone()
        except Exception as exc:
            pg_status = f"error: {exc.__class__.__name__}"
            http_status = 503

        try:
            redis_conn = get_redis_connection("default")
            if not redis_conn.ping():
                raise RuntimeError("Redis PING returned falsy")
            cache.set("healthcheck:probe", "ok", timeout=10)
            if cache.get("healthcheck:probe") != "ok":
                raise RuntimeError("Redis cache round-trip mismatch")
        except Exception as exc:
            redis_status = f"error: {exc.__class__.__name__}"
            http_status = 503

        return JsonResponse(
            {
                "status": "ok" if http_status == 200 else "degraded",
                "postgres": pg_status,
                "redis": redis_status,
            },
            status=http_status,
        )


@method_decorator(ensure_csrf_cookie, name="dispatch")
class SPAIndexView(View):
    """Serve compiled React + TypeScript index.html for client-side routes."""

    def get(self, request):
        index_path = settings.FRONTEND_DIST_DIR / "index.html"
        if not index_path.is_file():
            return HttpResponse(
                "Frontend bundle not built yet. Run `cd frontend && npm run build`.",
                status=503,
                content_type="text/plain",
            )
        return HttpResponse(index_path.read_text(encoding="utf-8"), content_type="text/html; charset=utf-8")
