import re

from django.contrib.auth import authenticate, get_user_model, login, logout
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import status
from rest_framework.authentication import SessionAuthentication
from rest_framework.response import Response
from rest_framework.views import APIView

from reviews import services

USERNAME_RE = re.compile(r"^[a-zA-Z0-9._-]{3,40}$")


def _serialize_user(user) -> dict:
    return {
        "username": user.username,
        "displayName": user.first_name or user.username,
        "email": user.email,
    }


@method_decorator(ensure_csrf_cookie, name="dispatch")
class AuthMeView(APIView):
    authentication_classes = [SessionAuthentication]

    def get(self, request):
        services.ensure_demo_user()
        if request.user and request.user.is_authenticated:
            return Response({"authenticated": True, "user": _serialize_user(request.user)})
        return Response({"authenticated": False, "user": None})


class AuthLoginView(APIView):
    authentication_classes = [SessionAuthentication]

    def post(self, request):
        services.ensure_demo_user()
        username = str(request.data.get("username") or "").strip()
        password = str(request.data.get("password") or "")
        if not username or not password:
            return Response(
                {"detail": "Username and password are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = authenticate(request, username=username, password=password)
        if user is None:
            return Response(
                {"detail": "Invalid username or password. Use curator / almanak2025 or create an account."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        login(request, user)
        return Response({"authenticated": True, "user": _serialize_user(user)})


class AuthRegisterView(APIView):
    authentication_classes = [SessionAuthentication]

    def post(self, request):
        username = str(request.data.get("username") or "").strip()
        password = str(request.data.get("password") or "")
        display_name = str(request.data.get("displayName") or "").strip()
        email = str(request.data.get("email") or "").strip()

        if not USERNAME_RE.match(username):
            return Response(
                {"detail": "Username must be 3–40 characters (letters, numbers, ., _, -)."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if len(password) < 6:
            return Response(
                {"detail": "Password must be at least 6 characters."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        User = get_user_model()
        if User.objects.filter(username__iexact=username).exists():
            return Response(
                {"detail": f'Username "{username}" is already taken.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = User.objects.create_user(
            username=username,
            password=password,
            email=email,
            first_name=display_name or username,
        )
        login(request, user)
        return Response({"authenticated": True, "user": _serialize_user(user)}, status=status.HTTP_201_CREATED)


class AuthLogoutView(APIView):
    authentication_classes = [SessionAuthentication]

    def post(self, request):
        logout(request)
        return Response({"authenticated": False, "user": None})
