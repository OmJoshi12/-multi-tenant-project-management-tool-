from django.core.management.base import BaseCommand
from django.db import transaction

from core.demo_seed import DEMO_ORG_SLUGS, ensure_seeded_for_slug, reset_demo_data


class Command(BaseCommand):
    help = "Seed demo data for local development"

    def add_arguments(self, parser):
        parser.add_argument("--reset", action="store_true", help="Delete existing demo data first")
        parser.add_argument(
            "--min-projects",
            type=int,
            default=10,
            help="Minimum number of projects to ensure per demo org",
        )

    @transaction.atomic
    def handle(self, *args, **options):
        reset = bool(options.get("reset"))
        min_projects = int(options.get("min_projects") or 10)

        if reset:
            reset_demo_data()

        for slug in DEMO_ORG_SLUGS:
            ensure_seeded_for_slug(slug, min_projects=min_projects)

        self.stdout.write(self.style.SUCCESS("Seeded demo data."))
