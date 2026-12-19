from django.core.management.base import BaseCommand

from reviews.services import ensure_seeded_workspaces


class Command(BaseCommand):
    help = "Idempotently seed all 4 Year-in-Review Analyst workspaces (Test A, Test B, Showcase 2025, Blank)."

    def handle(self, *args, **options):
        created = ensure_seeded_workspaces()
        self.stdout.write(self.style.SUCCESS(f"Seeded/verified workspaces (newly created: {created})."))
