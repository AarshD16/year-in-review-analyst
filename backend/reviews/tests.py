from unittest.mock import patch

from django.core.cache import cache
from django.test import TransactionTestCase
from rest_framework.test import APIClient

from reviews.ai_client import extract_interaction_text
from reviews.services import ensure_seeded_workspaces


class YearInReviewBackendTests(TransactionTestCase):
    def setUp(self):
        cache.clear()
        ensure_seeded_workspaces()
        self.client = APIClient()

    def test_health_probe_postgres_and_redis(self):
        resp = self.client.get("/api/health/")
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertEqual(data["status"], "ok")
        self.assertEqual(data["postgres"], "ok")
        self.assertEqual(data["redis"], "ok")

    def test_redis_cache_hit_and_commit_safe_invalidation(self):
        r1 = self.client.get("/api/reviews/individual-2025/")
        self.assertEqual(r1.status_code, 200)
        self.assertEqual(r1["X-Cache"], "MISS")

        r2 = self.client.get("/api/reviews/individual-2025/")
        self.assertEqual(r2.status_code, 200)
        self.assertEqual(r2["X-Cache"], "HIT")

        # Mutation must invalidate cache via transaction.on_commit
        mut = self.client.post("/api/reviews/individual-2025/revisions/leave/", {"leaveDays": 10}, format="json")
        self.assertEqual(mut.status_code, 200)
        self.assertEqual(mut.json()["octoberLeaveDays"], 10)

        r3 = self.client.get("/api/reviews/individual-2025/")
        self.assertEqual(r3["X-Cache"], "MISS")
        self.assertEqual(r3.json()["octoberLeaveDays"], 10)

    def test_showcase_workspace_seeded_12_months(self):
        resp = self.client.get("/api/reviews/showcase-2025/")
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertEqual(len(data["coverage"]["coveredMonths"]), 12)
        self.assertGreaterEqual(len(data["story"]["redactedItems"]), 1)

    def test_acceptance_test_a_end_to_end_and_privacy_ai_guard(self):
        # A2 + A3
        q2 = self.client.post(
            "/api/reviews/individual-2025/questions/",
            {"question": "Was October my most draining month?"},
            format="json",
        )
        self.assertIn("October 23 journal", q2.json()["questions"][-1]["answer"])

        q3 = self.client.post(
            "/api/reviews/individual-2025/questions/",
            {"question": "Ten October weekdays were leave days with no work"},
            format="json",
        )
        self.assertEqual(q3.json()["octoberLeaveDays"], 10)

        # A5: Mark journal and leave context private
        self.client.patch("/api/reviews/individual-2025/sources/src-oct-journal/privacy/")
        self.client.patch("/api/reviews/individual-2025/sources/src-user-leave/privacy/")

        captured_prompts = []

        def fake_gemini(prompt: str):
            captured_prompts.append(prompt)
            return {"ok": True, "text": '{"headline": "November Launch Shipped", "lead": "Delivered November production launch cleanly."}', "model": "gemini-4-hydrogen", "provider": "gemini-interactions", "error": ""}

        with patch("reviews.ai_client.call_gemini_interaction", side_effect=fake_gemini):
            story_resp = self.client.post("/api/reviews/individual-2025/story/generate/")
            self.assertEqual(story_resp.status_code, 200)

        self.assertEqual(len(captured_prompts), 1)
        prompt_sent = captured_prompts[0].lower()
        self.assertNotIn("exhausted", prompt_sent)
        self.assertNotIn("leave", prompt_sent)
        self.assertNotIn("1.0", prompt_sent)
        self.assertIn("november", prompt_sent)

        md = story_resp.json()["story"]["shareableMarkdown"]
        self.assertNotIn("exhausted", md.lower())
        self.assertNotIn("leave", md.lower())
        self.assertIn("November", md)

    def test_acceptance_test_b_team_conflict_and_clarification(self):
        resp = self.client.post(
            "/api/reviews/team-2025/revisions/team-clarification/",
            {"clarification": "Feedback became clearer with fewer revision loops."},
            format="json",
        )
        self.assertEqual(resp.status_code, 200)
        finding = resp.json()["findings"][0]
        self.assertIn("without faster approval turnaround", finding["interpretation"])
        self.assertEqual(finding["measureValue"], "18.4h -> 18.6h")

    def test_r1_to_r4_edge_cases_and_gemini_parser(self):
        pack = self.client.post("/api/reviews/individual-2025/sources/edge-pack/")
        self.assertEqual(pack.status_code, 200)
        self.assertEqual(len(pack.json()["coverage"]["failedSources"]), 1)
        self.assertEqual(pack.json()["coverage"]["undatedContextCount"], 1)

        self.assertEqual(extract_interaction_text({"outputs": [{"text": "Hello AI"}]}), "Hello AI")
        self.assertEqual(extract_interaction_text({"output": {"text": "Ready"}}), "Ready")

    def test_auth_session_login_register_and_logout(self):
        me_initial = self.client.get("/api/auth/me/")
        self.assertEqual(me_initial.status_code, 200)
        self.assertFalse(me_initial.json()["authenticated"])

        bad_login = self.client.post(
            "/api/auth/login/",
            {"username": "curator", "password": "wrong-password"},
            format="json",
        )
        self.assertEqual(bad_login.status_code, 400)

        good_login = self.client.post(
            "/api/auth/login/",
            {"username": "curator", "password": "almanak2025"},
            format="json",
        )
        self.assertEqual(good_login.status_code, 200)
        self.assertTrue(good_login.json()["authenticated"])
        self.assertEqual(good_login.json()["user"]["username"], "curator")

        me_authed = self.client.get("/api/auth/me/")
        self.assertEqual(me_authed.status_code, 200)
        self.assertTrue(me_authed.json()["authenticated"])
        self.assertEqual(me_authed.json()["user"]["displayName"], "Archival Curator")

        out = self.client.post("/api/auth/logout/")
        self.assertEqual(out.status_code, 200)
        self.assertFalse(out.json()["authenticated"])

        reg = self.client.post(
            "/api/auth/register/",
            {"username": "archivist01", "password": "secret-pass-99", "displayName": "Lead Archivist"},
            format="json",
        )
        self.assertEqual(reg.status_code, 201)
        self.assertTrue(reg.json()["authenticated"])
        self.assertEqual(reg.json()["user"]["displayName"], "Lead Archivist")

        me_reg = self.client.get("/api/auth/me/")
        self.assertTrue(me_reg.json()["authenticated"])
        self.assertEqual(me_reg.json()["user"]["username"], "archivist01")
