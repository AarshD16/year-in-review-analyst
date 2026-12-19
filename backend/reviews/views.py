from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from reviews import selectors, services


class WorkspaceListView(APIView):
    def get(self, request):
        services.ensure_seeded_workspaces()
        return Response({"workspaces": selectors.list_workspace_summaries()})


class WorkspaceDetailView(APIView):
    def get(self, request, slug: str):
        services.ensure_seeded_workspaces()
        payload, cache_hit = selectors.get_workspace_payload(slug)
        resp = Response(payload)
        resp["X-Cache"] = "HIT" if cache_hit else "MISS"
        return resp


class WorkspaceResetView(APIView):
    def post(self, request, slug: str):
        services.ensure_seeded_workspaces()
        return Response(services.reset_workspace(slug))


class SourceIngestView(APIView):
    def post(self, request, slug: str):
        filename = str(request.data.get("filename") or "pasted-note.md")
        content = str(request.data.get("content") or "")
        is_private = bool(request.data.get("isPrivate", False))
        return Response(services.ingest_note_or_file(slug, filename, content, is_private), status=status.HTTP_201_CREATED)


class EdgeCasePackView(APIView):
    def post(self, request, slug: str):
        return Response(services.load_edge_case_pack(slug))


class DuplicateResolveView(APIView):
    def post(self, request, slug: str, dup_key: str):
        resolution = str(request.data.get("resolution") or "merged_duplicate")
        if resolution not in {"merged_duplicate", "kept_distinct", "pending"}:
            return Response({"detail": "Invalid resolution"}, status=status.HTTP_400_BAD_REQUEST)
        return Response(services.resolve_duplicate(slug, dup_key, resolution))


class SourcePrivacyToggleView(APIView):
    def patch(self, request, slug: str, source_key: str):
        return Response(services.toggle_source_privacy(slug, source_key))


class PrivacyModeToggleView(APIView):
    def patch(self, request, slug: str):
        strict = bool(request.data.get("strictPrivacyRedaction", True))
        return Response(services.toggle_privacy_mode(slug, strict))


class FindingDismissToggleView(APIView):
    def post(self, request, slug: str, finding_key: str):
        return Response(services.toggle_finding_dismiss(slug, finding_key))


class QuestionAskView(APIView):
    def post(self, request, slug: str):
        q = str(request.data.get("question") or "").strip()
        if not q:
            return Response({"detail": "Question cannot be empty."}, status=status.HTTP_400_BAD_REQUEST)
        return Response(services.ask_question(slug, q), status=status.HTTP_201_CREATED)


class LeaveRevisionView(APIView):
    def post(self, request, slug: str):
        try:
            days = int(request.data.get("leaveDays", 0))
        except (TypeError, ValueError):
            return Response({"detail": "leaveDays must be an integer."}, status=status.HTTP_400_BAD_REQUEST)
        note = str(request.data.get("note") or "")
        return Response(services.apply_leave_revision(slug, days, note))


class TeamClarificationView(APIView):
    def post(self, request, slug: str):
        note = str(request.data.get("clarification") or "").strip()
        if not note:
            return Response({"detail": "Clarification cannot be empty."}, status=status.HTTP_400_BAD_REQUEST)
        return Response(services.apply_team_clarification(slug, note))


class PlanActionUpdateView(APIView):
    def patch(self, request, slug: str, action_key: str):
        return Response(services.update_plan_action(slug, action_key, dict(request.data)))


class AIReportAnalysisView(APIView):
    def post(self, request, slug: str):
        return Response(services.run_ai_report_analysis(slug))


class AIShareableStoryView(APIView):
    def post(self, request, slug: str):
        return Response(services.run_ai_shareable_story(slug))
