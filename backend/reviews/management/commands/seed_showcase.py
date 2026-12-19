from django.core.management.base import BaseCommand

from reviews.services import ensure_seeded_workspaces


class Command(BaseCommand):
    help = "Idempotently seed ALMANAK full showcase workspaces (almanak-2025, studio-team-2025) and demo curator."

    def handle(self, *args, **options):
        created = ensure_seeded_workspaces()
        self.stdout.write(self.style.SUCCESS(f"Seeded/verified workspaces (newly created: {created})."))
