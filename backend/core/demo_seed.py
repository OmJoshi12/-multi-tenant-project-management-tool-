from __future__ import annotations

import random
from datetime import timedelta

from django.db import transaction
from django.utils import timezone
from django.utils.text import slugify

from core.models import Organization, Project, ProjectStatus, Task, TaskComment, TaskStatus


DEMO_ORG_SLUGS = ["acme", "globex", "org-a", "org-b"]

PROJECT_CATALOG: list[tuple[str, str]] = [
    (
        "Website Redesign",
        "Refresh the marketing site with a faster, cleaner narrative and tighter conversion path.",
    ),
    (
        "AI Analytics Platform",
        "Build a unified analytics surface with anomaly detection, cohorts, and exportable dashboards.",
    ),
    (
        "Mobile App v2",
        "Redesign onboarding, ship offline mode, and hit a 4.7+ store rating.",
    ),
    (
        "Internal Admin Tool",
        "Replace spreadsheets with a role-based control center for operations.",
    ),
    (
        "Marketing Automation",
        "Automate lead routing, drip campaigns, and lifecycle scoring.",
    ),
    (
        "Customer Dashboard",
        "A premium self-serve workspace for customer health, usage, and billing.",
    ),
    (
        "Billing Revamp",
        "Improve invoice clarity, add proration, and reduce churn from billing friction.",
    ),
    (
        "Design System",
        "Ship a component library, tokens, and motion guidelines across the product.",
    ),
    (
        "Security Hardening",
        "Tighten auth flows, audit logs, and organization isolation guarantees.",
    ),
    (
        "API Reliability",
        "Improve p95 latency, add retries, and stabilize GraphQL caching semantics.",
    ),
    (
        "Onboarding Flow",
        "A personalized onboarding checklist that feels like a product, not a form.",
    ),
    (
        "Search & Command",
        "Global search, keyboard-first navigation, and command palette power-ups.",
    ),
]

ASSIGNEES = [
    "pm@acme.com",
    "designer@acme.com",
    "frontend@acme.com",
    "backend@acme.com",
    "qa@acme.com",
    "growth@acme.com",
    "ops@acme.com",
]

AUTHORS = [
    "pm@acme.com",
    "designer@acme.com",
    "frontend@acme.com",
    "backend@acme.com",
    "qa@acme.com",
]

TASK_TITLE_SEEDS = [
    "Define scope and success metrics",
    "Draft high-fidelity mockups",
    "Implement core UI states",
    "Add motion + micro-interactions",
    "Wire GraphQL queries and cache updates",
    "Tighten error states and skeletons",
    "Ship responsive layout pass",
    "Instrument analytics events",
    "Run perf + reduce-motion audit",
    "Write release notes and rollout plan",
    "Add empty states and onboarding",
    "Refactor for composability",
    "QA the edge cases",
    "Finalize copy and tone",
    "Polish: spacing, shadows, focus rings",
]

COMMENT_SEEDS = [
    "Love the direction — can we tighten the spacing on the header?",
    "This feels great. Can we add a subtle hover lift + bloom on the primary action?",
    "Heads up: status transitions should feel like a single continuous motion.",
    "Let’s keep copy short and confident. No filler.",
    "Can you verify org isolation with a second tenant before we ship?",
    "Performance note: avoid re-rendering the whole column on small updates.",
    "We should add a small empty state illustration here.",
    "The glass blur is perfect — might need a touch more contrast in dark mode.",
    "Ship it. This feels premium.",
]


def _rng_for(org_slug: str) -> random.Random:
    return random.Random(f"pms-demo:{org_slug}")


def _weighted_choice(rng: random.Random, values: list[str], weights: list[int]) -> str:
    return rng.choices(values, weights=weights, k=1)[0]


def _project_status(rng: random.Random) -> str:
    return _weighted_choice(
        rng,
        [ProjectStatus.ACTIVE, ProjectStatus.ON_HOLD, ProjectStatus.COMPLETED],
        [75, 15, 10],
    )


def _task_status(rng: random.Random) -> str:
    return _weighted_choice(
        rng,
        [TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.DONE],
        [40, 40, 20],
    )


def _seed_project(org: Organization, name: str, description: str, rng: random.Random) -> Project:
    today = timezone.now().date()
    due_date = today + timedelta(days=rng.randint(10, 90))

    project, _ = Project.objects.get_or_create(
        organization=org,
        name=name,
        defaults={
            "description": description,
            "status": _project_status(rng),
            "due_date": due_date,
        },
    )

    if Task.objects.filter(project=project).exists():
        return project

    task_count = rng.randint(8, 15)
    for i in range(task_count):
        base_title = rng.choice(TASK_TITLE_SEEDS)
        title = f"{base_title} · {i + 1:02d}"
        task_due = today + timedelta(days=rng.randint(1, 60))
        assignee = rng.choice(ASSIGNEES)

        task = Task.objects.create(
            project=project,
            title=title,
            description=f"{description} ({i + 1}/{task_count})",
            status=_task_status(rng),
            assignee_email=assignee,
            due_date=task_due,
        )

        comment_count = rng.randint(3, 6)
        for j in range(comment_count):
            author = rng.choice(AUTHORS)
            content = rng.choice(COMMENT_SEEDS)
            if j == 0:
                content = f"Kickoff: {content}"
            TaskComment.objects.create(task=task, content=content, author_email=author)

    return project


@transaction.atomic
def ensure_seeded_for_slug(org_slug: str, *, min_projects: int = 10) -> Organization:
    slug = slugify(org_slug)
    if not slug:
        raise ValueError("org_slug is required")

    org, _ = Organization.objects.get_or_create(
        slug=slug,
        defaults={"name": f"{slug.title()} Workspace", "contact_email": f"admin@{slug}.com"},
    )

    existing = Project.objects.filter(organization=org).count()
    if existing >= min_projects:
        return org

    rng = _rng_for(slug)
    catalog = PROJECT_CATALOG[:]
    rng.shuffle(catalog)
    for name, desc in catalog[: max(min_projects, 10)]:
        _seed_project(org, name, desc, rng)

    return org


@transaction.atomic
def reset_demo_data(*, slugs: list[str] | None = None) -> None:
    demo_slugs = [slugify(s) for s in (slugs or DEMO_ORG_SLUGS)]

    TaskComment.objects.filter(task__project__organization__slug__in=demo_slugs).delete()
    Task.objects.filter(project__organization__slug__in=demo_slugs).delete()
    Project.objects.filter(organization__slug__in=demo_slugs).delete()
    Organization.objects.filter(slug__in=demo_slugs).delete()
