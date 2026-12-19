from django.contrib import admin
from django.urls import include, path, re_path

from common.views import HealthCheckView, SPAIndexView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", HealthCheckView.as_view(), name="health-check"),
    path("api/", include("reviews.urls")),
    re_path(r"^(?!api/|admin/|static/|media/).*$", SPAIndexView.as_view(), name="spa-index"),
]
