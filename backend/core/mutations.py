import graphene
from graphql import GraphQLError

from core.models import Project, ProjectStatus, Task, TaskComment, TaskStatus
from core.permissions import require_organization
from core.schema_types import ProjectType, TaskCommentType, TaskType


_MISSING = object()


def _input_get(input_obj, key: str, default=_MISSING):
    if isinstance(input_obj, dict):
        return input_obj.get(key, default)
    if hasattr(input_obj, key):
        return getattr(input_obj, key)
    getter = getattr(input_obj, "get", None)
    if callable(getter):
        return getter(key, default)
    return default


def _input_has(input_obj, key: str) -> bool:
    if isinstance(input_obj, dict):
        return key in input_obj
    if hasattr(input_obj, key):
        return True
    return False


class CreateProjectInput(graphene.InputObjectType):
    name = graphene.String(required=True)
    description = graphene.String(required=False)
    status = graphene.String(required=False)
    due_date = graphene.Date(required=False)


class UpdateProjectInput(graphene.InputObjectType):
    project_id = graphene.ID(required=True)
    name = graphene.String(required=False)
    description = graphene.String(required=False)
    status = graphene.String(required=False)
    due_date = graphene.Date(required=False)


class CreateTaskInput(graphene.InputObjectType):
    project_id = graphene.ID(required=True)
    title = graphene.String(required=True)
    description = graphene.String(required=False)
    status = graphene.String(required=False)
    assignee_email = graphene.String(required=False)
    due_date = graphene.Date(required=False)


class UpdateTaskInput(graphene.InputObjectType):
    task_id = graphene.ID(required=True)
    title = graphene.String(required=False)
    description = graphene.String(required=False)
    assignee_email = graphene.String(required=False)
    due_date = graphene.Date(required=False)


class CreateProject(graphene.Mutation):
    class Arguments:
        input = CreateProjectInput(required=True)

    project = graphene.Field(ProjectType, required=True)

    def mutate(self, info, input: CreateProjectInput):
        org = require_organization(info.context)
        name = _input_get(input, "name")
        if not name:
            raise GraphQLError("name is required")

        status = _input_get(input, "status") or ProjectStatus.ACTIVE
        if status not in ProjectStatus.values:
            raise GraphQLError("Invalid project status")

        project = Project.objects.create(
            organization=org,
            name=name,
            description=_input_get(input, "description", "") or "",
            status=status,
            due_date=_input_get(input, "due_date", None),
        )
        return CreateProject(project=project)


class UpdateProject(graphene.Mutation):
    class Arguments:
        input = UpdateProjectInput(required=True)

    project = graphene.Field(ProjectType, required=True)

    def mutate(self, info, input: UpdateProjectInput):
        org = require_organization(info.context)
        project_id = _input_get(input, "project_id")
        try:
            project = Project.objects.get(id=project_id, organization=org)
        except Project.DoesNotExist:
            raise GraphQLError("Project not found")

        name = _input_get(input, "name", _MISSING)
        if name is not _MISSING:
            project.name = name

        description = _input_get(input, "description", _MISSING)
        if description is not _MISSING:
            project.description = description

        status = _input_get(input, "status", _MISSING)
        if status is not _MISSING:
            if status not in ProjectStatus.values:
                raise GraphQLError("Invalid project status")
            project.status = status

        if _input_has(input, "due_date"):
            project.due_date = _input_get(input, "due_date", None)

        project.save()
        return UpdateProject(project=project)


class CreateTask(graphene.Mutation):
    class Arguments:
        input = CreateTaskInput(required=True)

    task = graphene.Field(TaskType, required=True)

    def mutate(self, info, input: CreateTaskInput):
        org = require_organization(info.context)
        project_id = _input_get(input, "project_id")
        title = _input_get(input, "title")
        if not title:
            raise GraphQLError("title is required")
        try:
            project = Project.objects.get(id=project_id, organization=org)
        except Project.DoesNotExist:
            raise GraphQLError("Project not found")

        status = _input_get(input, "status") or TaskStatus.TODO
        if status not in TaskStatus.values:
            raise GraphQLError("Invalid task status")

        task = Task.objects.create(
            project=project,
            title=title,
            description=_input_get(input, "description", "") or "",
            status=status,
            assignee_email=_input_get(input, "assignee_email", "") or "",
            due_date=_input_get(input, "due_date", None),
        )
        return CreateTask(task=task)


class UpdateTask(graphene.Mutation):
    class Arguments:
        input = UpdateTaskInput(required=True)

    task = graphene.Field(TaskType, required=True)

    def mutate(self, info, input: UpdateTaskInput):
        org = require_organization(info.context)
        task_id = _input_get(input, "task_id")
        try:
            task = Task.objects.get(id=task_id, project__organization=org)
        except Task.DoesNotExist:
            raise GraphQLError("Task not found")

        title = _input_get(input, "title", _MISSING)
        if title is not _MISSING:
            task.title = title

        description = _input_get(input, "description", _MISSING)
        if description is not _MISSING:
            task.description = description

        assignee_email = _input_get(input, "assignee_email", _MISSING)
        if assignee_email is not _MISSING:
            task.assignee_email = assignee_email

        if _input_has(input, "due_date"):
            task.due_date = _input_get(input, "due_date", None)

        task.save()
        return UpdateTask(task=task)


class UpdateTaskStatus(graphene.Mutation):
    class Arguments:
        task_id = graphene.ID(required=True)
        status = graphene.String(required=True)

    task = graphene.Field(TaskType, required=True)

    def mutate(self, info, task_id: str, status: str):
        org = require_organization(info.context)
        if status not in TaskStatus.values:
            raise GraphQLError("Invalid task status")
        try:
            task = Task.objects.get(id=task_id, project__organization=org)
        except Task.DoesNotExist:
            raise GraphQLError("Task not found")

        task.status = status
        task.save(update_fields=["status"])
        return UpdateTaskStatus(task=task)


class AddTaskComment(graphene.Mutation):
    class Arguments:
        task_id = graphene.ID(required=True)
        content = graphene.String(required=True)
        author_email = graphene.String(required=True)

    comment = graphene.Field(TaskCommentType, required=True)

    def mutate(self, info, task_id: str, content: str, author_email: str):
        org = require_organization(info.context)
        try:
            task = Task.objects.get(id=task_id, project__organization=org)
        except Task.DoesNotExist:
            raise GraphQLError("Task not found")

        comment = TaskComment.objects.create(task=task, content=content, author_email=author_email)
        return AddTaskComment(comment=comment)


class UpdateTaskComment(graphene.Mutation):
    class Arguments:
        comment_id = graphene.ID(required=True)
        content = graphene.String(required=True)

    comment = graphene.Field(TaskCommentType, required=True)

    def mutate(self, info, comment_id: str, content: str):
        org = require_organization(info.context)
        if not content or not content.strip():
            raise GraphQLError("content is required")

        try:
            comment = TaskComment.objects.get(id=comment_id, task__project__organization=org)
        except TaskComment.DoesNotExist:
            raise GraphQLError("Comment not found")

        comment.content = content
        comment.save(update_fields=["content"])
        return UpdateTaskComment(comment=comment)


class DeleteTaskComment(graphene.Mutation):
    class Arguments:
        comment_id = graphene.ID(required=True)

    deleted_comment_id = graphene.ID(required=True)
    task_id = graphene.ID(required=True)

    def mutate(self, info, comment_id: str):
        org = require_organization(info.context)
        try:
            comment = TaskComment.objects.select_related("task").get(
                id=comment_id,
                task__project__organization=org,
            )
        except TaskComment.DoesNotExist:
            raise GraphQLError("Comment not found")

        deleted_comment_id = str(comment.id)
        task_id = str(comment.task_id)
        comment.delete()
        return DeleteTaskComment(deleted_comment_id=deleted_comment_id, task_id=task_id)


class DeleteProject(graphene.Mutation):
    class Arguments:
        project_id = graphene.ID(required=True)

    deleted_project_id = graphene.ID(required=True)

    def mutate(self, info, project_id: str):
        org = require_organization(info.context)
        try:
            project = Project.objects.get(id=project_id, organization=org)
        except Project.DoesNotExist:
            raise GraphQLError("Project not found")

        deleted_id = str(project.id)
        project.delete()
        return DeleteProject(deleted_project_id=deleted_id)


class DeleteTask(graphene.Mutation):
    class Arguments:
        task_id = graphene.ID(required=True)

    deleted_task_id = graphene.ID(required=True)
    project_id = graphene.ID(required=True)

    def mutate(self, info, task_id: str):
        org = require_organization(info.context)
        try:
            task = Task.objects.select_related("project").get(id=task_id, project__organization=org)
        except Task.DoesNotExist:
            raise GraphQLError("Task not found")

        deleted_task_id = str(task.id)
        project_id = str(task.project_id)
        task.delete()
        return DeleteTask(deleted_task_id=deleted_task_id, project_id=project_id)


class Mutation(graphene.ObjectType):
    create_project = CreateProject.Field()
    update_project = UpdateProject.Field()
    delete_project = DeleteProject.Field()
    create_task = CreateTask.Field()
    update_task = UpdateTask.Field()
    update_task_status = UpdateTaskStatus.Field()
    delete_task = DeleteTask.Field()
    add_task_comment = AddTaskComment.Field()
    update_task_comment = UpdateTaskComment.Field()
    delete_task_comment = DeleteTaskComment.Field()
