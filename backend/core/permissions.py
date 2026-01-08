from __future__ import annotations

from typing import Optional

from django.http import HttpRequest
from django.conf import settings
from graphql import GraphQLError

from core.models import Organization
from core.demo_seed import DEMO_ORG_SLUGS, ensure_seeded_for_slug


ORG_HEADER = "HTTP_X_ORG_SLUG"


def get_request_org_slug(request: HttpRequest) -> Optional[str]:
    slug = request.META.get(ORG_HEADER)
    if not slug:
        return None
    return slug.strip().lower()


def get_organization_for_request(request: HttpRequest) -> Optional[Organization]:
    if hasattr(request, "organization"):
        return getattr(request, "organization")

    slug = get_request_org_slug(request)
    if not slug:
        setattr(request, "organization", None)
        return None

    if bool(getattr(settings, "DEBUG", False)) and slug in DEMO_ORG_SLUGS:
        org = ensure_seeded_for_slug(slug)
    else:
        try:
            org = Organization.objects.get(slug=slug)
        except Organization.DoesNotExist:
            org = None

    setattr(request, "organization", org)
    return org


def require_organization(request: HttpRequest) -> Organization:
    org = get_organization_for_request(request)
    if not org:
        raise GraphQLError("Invalid or missing organization context")
    return org


class OrganizationContextMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request: HttpRequest):
        get_organization_for_request(request)
        return self.get_response(request)
