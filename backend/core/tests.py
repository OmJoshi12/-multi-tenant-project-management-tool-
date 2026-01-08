from typing import Optional

from django.test import RequestFactory, TestCase
from graphene.test import Client

from core.models import Organization, Project, Task, TaskComment
from core.schema import schema


class MultiTenantGraphQLTests(TestCase):
    def setUp(self):
        self.client = Client(schema)
        self.rf = RequestFactory()

        self.org_a = Organization.objects.create(name="Org A", slug="org-a", contact_email="a@org.com")
        self.org_b = Organization.objects.create(name="Org B", slug="org-b", contact_email="b@org.com")

        self.project_a = Project.objects.create(organization=self.org_a, name="Project A", description="", status="ACTIVE")
        self.project_b = Project.objects.create(organization=self.org_b, name="Project B", description="", status="ACTIVE")

        self.task_a = Task.objects.create(project=self.project_a, title="Task A", description="", status="TODO", assignee_email="")
        self.task_b = Task.objects.create(project=self.project_b, title="Task B", description="", status="TODO", assignee_email="")

        self.comment_a = TaskComment.objects.create(task=self.task_a, content="hello", author_email="a@org.com")
        self.comment_b = TaskComment.objects.create(task=self.task_b, content="hi", author_email="b@org.com")

    def _context(self, org_slug: Optional[str]):
        req = self.rf.post("/graphql/")
        if org_slug is not None:
            req.META["HTTP_X_ORG_SLUG"] = org_slug
        return req

    def test_requires_org_header(self):
        query = """
        query { projects { id name } }
        """
        result = self.client.execute(query, context_value=self._context(None))
        self.assertIn("errors", result)

    def test_projects_are_scoped_by_org(self):
        query = """
        query { projects { name } }
        """
        result_a = self.client.execute(query, context_value=self._context("org-a"))
        self.assertNotIn("errors", result_a)
        names_a = [p["name"] for p in result_a["data"]["projects"]]
        self.assertEqual(names_a, ["Project A"])

        result_b = self.client.execute(query, context_value=self._context("org-b"))
        self.assertNotIn("errors", result_b)
        names_b = [p["name"] for p in result_b["data"]["projects"]]
        self.assertEqual(names_b, ["Project B"])

    def test_invalid_org_slug_is_rejected(self):
        query = """
        query { projects { id } }
        """
        result = self.client.execute(query, context_value=self._context("does-not-exist"))
        self.assertIn("errors", result)

    def test_cannot_read_other_org_project_by_id(self):
        query = """
        query($id: ID!) { project(projectId: $id) { id name } }
        """
        result = self.client.execute(
            query,
            variables={"id": str(self.project_b.id)},
            context_value=self._context("org-a"),
        )
        self.assertIn("errors", result)

    def test_update_task_status_is_scoped(self):
        mutation = """
        mutation($id: ID!, $status: String!) {
          updateTaskStatus(taskId: $id, status: $status) { task { id status } }
        }
        """
        result = self.client.execute(
            mutation,
            variables={"id": str(self.task_b.id), "status": "DONE"},
            context_value=self._context("org-a"),
        )
        self.assertIn("errors", result)

    def test_cascade_delete_from_organization(self):
        self.assertEqual(Project.objects.filter(organization=self.org_a).count(), 1)
        self.assertEqual(Task.objects.filter(project__organization=self.org_a).count(), 1)
        self.assertEqual(TaskComment.objects.filter(task__project__organization=self.org_a).count(), 1)

        self.org_a.delete()
        self.assertEqual(Project.objects.filter(organization=self.org_a).count(), 0)
        self.assertEqual(Task.objects.filter(project__organization=self.org_a).count(), 0)
        self.assertEqual(TaskComment.objects.filter(task__project__organization=self.org_a).count(), 0)

    def test_delete_task_is_scoped(self):
        mutation = """
        mutation($id: ID!) {
          deleteTask(taskId: $id) { deletedTaskId projectId }
        }
        """
        result = self.client.execute(
            mutation,
            variables={"id": str(self.task_b.id)},
            context_value=self._context("org-a"),
        )
        self.assertIn("errors", result)

    def test_delete_project_is_scoped(self):
        mutation = """
        mutation($id: ID!) {
          deleteProject(projectId: $id) { deletedProjectId }
        }
        """
        result = self.client.execute(
            mutation,
            variables={"id": str(self.project_b.id)},
            context_value=self._context("org-a"),
        )
        self.assertIn("errors", result)

    def test_update_task_comment_is_scoped(self):
        mutation = """
        mutation($id: ID!, $content: String!) {
          updateTaskComment(commentId: $id, content: $content) { comment { id content } }
        }
        """
        result = self.client.execute(
            mutation,
            variables={"id": str(self.comment_b.id), "content": "nope"},
            context_value=self._context("org-a"),
        )
        self.assertIn("errors", result)

    def test_delete_task_comment_is_scoped(self):
        mutation = """
        mutation($id: ID!) {
          deleteTaskComment(commentId: $id) { deletedCommentId taskId }
        }
        """
        result = self.client.execute(
            mutation,
            variables={"id": str(self.comment_b.id)},
            context_value=self._context("org-a"),
        )
        self.assertIn("errors", result)

    def test_delete_project_cascades_tasks_and_comments(self):
        self.assertEqual(Project.objects.filter(organization=self.org_a).count(), 1)
        self.assertEqual(Task.objects.filter(project__organization=self.org_a).count(), 1)
        self.assertEqual(TaskComment.objects.filter(task__project__organization=self.org_a).count(), 1)

        mutation = """
        mutation($id: ID!) {
          deleteProject(projectId: $id) { deletedProjectId }
        }
        """
        result = self.client.execute(
            mutation,
            variables={"id": str(self.project_a.id)},
            context_value=self._context("org-a"),
        )
        self.assertNotIn("errors", result)

        self.assertEqual(Project.objects.filter(organization=self.org_a).count(), 0)
        self.assertEqual(Task.objects.filter(project__organization=self.org_a).count(), 0)
        self.assertEqual(TaskComment.objects.filter(task__project__organization=self.org_a).count(), 0)
