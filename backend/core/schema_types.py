import graphene
from graphene_django import DjangoObjectType
from graphql import GraphQLError

from core.models import Project, Task, TaskComment
from core.permissions import require_organization


class TaskCommentType(DjangoObjectType):
    class Meta:
        model = TaskComment
        fields = ("id", "content", "author_email", "created_at")


class TaskType(DjangoObjectType):
    comments = graphene.List(TaskCommentType, required=True)

    class Meta:
        model = Task
        fields = (
            "id",
            "title",
            "description",
            "status",
            "assignee_email",
            "due_date",
            "created_at",
        )

    def resolve_comments(self, info):
        org = require_organization(info.context)
        if self.project.organization_id != org.id:
            raise GraphQLError("Task not found")
        return self.comments.order_by("created_at")


class ProjectType(DjangoObjectType):
    tasks = graphene.List(TaskType, required=True)
    task_count = graphene.Int(required=True)
    completed_tasks = graphene.Int(required=True)
    completion_percentage = graphene.Float(required=True)

    class Meta:
        model = Project
        fields = (
            "id",
            "name",
            "description",
            "status",
            "due_date",
            "created_at",
        )

    def resolve_tasks(self, info):
        org = require_organization(info.context)
        if self.organization_id != org.id:
            raise GraphQLError("Project not found")
        return self.tasks.order_by("-created_at")

    def resolve_task_count(self, info):
        org = require_organization(info.context)
        if self.organization_id != org.id:
            raise GraphQLError("Project not found")
        return self.tasks.count()

    def resolve_completed_tasks(self, info):
        org = require_organization(info.context)
        if self.organization_id != org.id:
            raise GraphQLError("Project not found")
        return self.tasks.filter(status="DONE").count()

    def resolve_completion_percentage(self, info):
        org = require_organization(info.context)
        if self.organization_id != org.id:
            raise GraphQLError("Project not found")
        total = self.tasks.count()
        if not total:
            return 0.0
        done = self.tasks.filter(status="DONE").count()
        return done / total * 100.0
