from django.urls import path

from reviews import auth_views, views

urlpatterns = [
    path("auth/me/", auth_views.AuthMeView.as_view(), name="auth-me"),
    path("auth/login/", auth_views.AuthLoginView.as_view(), name="auth-login"),
    path("auth/register/", auth_views.AuthRegisterView.as_view(), name="auth-register"),
    path("auth/logout/", auth_views.AuthLogoutView.as_view(), name="auth-logout"),
    path("reviews/", views.WorkspaceListView.as_view(), name="workspace-list"),
    path("reviews/<slug:slug>/", views.WorkspaceDetailView.as_view(), name="workspace-detail"),
    path("reviews/<slug:slug>/reset/", views.WorkspaceResetView.as_view(), name="workspace-reset"),
    path("reviews/<slug:slug>/sources/", views.SourceIngestView.as_view(), name="source-ingest"),
    path("reviews/<slug:slug>/sources/edge-pack/", views.EdgeCasePackView.as_view(), name="edge-pack"),
    path("reviews/<slug:slug>/sources/<str:source_key>/privacy/", views.SourcePrivacyToggleView.as_view(), name="source-privacy"),
    path("reviews/<slug:slug>/duplicates/<str:dup_key>/resolve/", views.DuplicateResolveView.as_view(), name="duplicate-resolve"),
    path("reviews/<slug:slug>/findings/<str:finding_key>/dismiss/", views.FindingDismissToggleView.as_view(), name="finding-dismiss"),
    path("reviews/<slug:slug>/questions/", views.QuestionAskView.as_view(), name="question-ask"),
    path("reviews/<slug:slug>/revisions/leave/", views.LeaveRevisionView.as_view(), name="leave-revision"),
    path("reviews/<slug:slug>/revisions/team-clarification/", views.TeamClarificationView.as_view(), name="team-clarification"),
    path("reviews/<slug:slug>/plan/<str:action_key>/", views.PlanActionUpdateView.as_view(), name="plan-update"),
    path("reviews/<slug:slug>/privacy-mode/", views.PrivacyModeToggleView.as_view(), name="privacy-mode"),
    path("reviews/<slug:slug>/analyze/", views.AIReportAnalysisView.as_view(), name="ai-analyze"),
    path("reviews/<slug:slug>/story/generate/", views.AIShareableStoryView.as_view(), name="ai-story"),
]
