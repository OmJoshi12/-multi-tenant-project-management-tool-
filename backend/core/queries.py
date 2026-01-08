import graphene
from django.db.models import Count, Q
from graphql import GraphQLError

from core.models import Project, Task, TaskComment
from core.permissions import require_organization
from core.schema_types import ProjectType, TaskCommentType, TaskType


class ProjectStatsType(graphene.ObjectType):
    total_tasks = graphene.Int(required=True)
    completed_tasks = graphene.Int(required=True)
    completion_percentage = graphene.Float(required=True)


class Query(graphene.ObjectType):
    projects = graphene.List(ProjectType, required=True)
    project = graphene.Field(ProjectType, project_id=graphene.ID(required=True))
    task_comments = graphene.List(TaskCommentType, task_id=graphene.ID(required=True), required=True)
    project_stats = graphene.Field(ProjectStatsType, project_id=graphene.ID(required=True), required=True)

    def resolve_projects(self, info):
        org = require_organization(info.context)
        return Project.objects.filter(organization=org).order_by("-created_at")

    def resolve_project(self, info, project_id: str):
        org = require_organization(info.context)
        try:
            return Project.objects.get(id=project_id, organization=org)
        except Project.DoesNotExist:
            raise GraphQLError("Project not found")

    def resolve_task_comments(self, info, task_id: str):
        org = require_organization(info.context)
        return TaskComment.objects.filter(task__id=task_id, task__project__organization=org).order_by("created_at")

    def resolve_project_stats(self, info, project_id: str):
        org = require_organization(info.context)
        qs = Task.objects.filter(project__id=project_id, project__organization=org)
        agg = qs.aggregate(
            total=Count("id"),
            completed=Count("id", filter=Q(status="DONE")),
        )
        total = agg["total"] or 0
        completed = agg["completed"] or 0
        pct = (completed / total * 100.0) if total else 0.0
        return ProjectStatsType(total_tasks=total, completed_tasks=completed, completion_percentage=pct)
