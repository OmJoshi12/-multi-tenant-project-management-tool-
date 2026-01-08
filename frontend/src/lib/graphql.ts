import { gql } from '@apollo/client'

export const GET_PROJECTS = gql`
  query Projects {
    projects {
      id
      name
      description
      status
      dueDate
      createdAt
      taskCount
      completedTasks
      completionPercentage
    }
  }
`

export const UPDATE_PROJECT = gql`
  mutation UpdateProject($input: UpdateProjectInput!) {
    updateProject(input: $input) {
      project {
        id
        name
        description
        status
        dueDate
        createdAt
        taskCount
        completedTasks
        completionPercentage
      }
    }
  }
`

export const DELETE_PROJECT = gql`
  mutation DeleteProject($projectId: ID!) {
    deleteProject(projectId: $projectId) {
      deletedProjectId
    }
  }
`

export const GET_PROJECT = gql`
  query Project($projectId: ID!) {
    project(projectId: $projectId) {
      id
      name
      description
      status
      dueDate
      createdAt
      taskCount
      completedTasks
      completionPercentage
      tasks {
        id
        title
        description
        status
        assigneeEmail
        dueDate
        createdAt
      }
    }
  }
`

export const GET_TASK_COMMENTS = gql`
  query TaskComments($taskId: ID!) {
    taskComments(taskId: $taskId) {
      id
      content
      authorEmail
      createdAt
    }
  }
`

export const PROJECT_STATS = gql`
  query ProjectStats($projectId: ID!) {
    projectStats(projectId: $projectId) {
      totalTasks
      completedTasks
      completionPercentage
    }
  }
`

export const CREATE_PROJECT = gql`
  mutation CreateProject($input: CreateProjectInput!) {
    createProject(input: $input) {
      project {
        id
        name
        description
        status
        dueDate
        createdAt
        taskCount
        completedTasks
        completionPercentage
      }
    }
  }
`

export const CREATE_TASK = gql`
  mutation CreateTask($input: CreateTaskInput!) {
    createTask(input: $input) {
      task {
        id
        title
        description
        status
        assigneeEmail
        dueDate
        createdAt
      }
    }
  }
`

export const UPDATE_TASK_STATUS = gql`
  mutation UpdateTaskStatus($taskId: ID!, $status: String!) {
    updateTaskStatus(taskId: $taskId, status: $status) {
      task {
        id
        status
      }
    }
  }
`

export const UPDATE_TASK = gql`
  mutation UpdateTask($input: UpdateTaskInput!) {
    updateTask(input: $input) {
      task {
        id
        title
        description
        assigneeEmail
        dueDate
      }
    }
  }
`

export const DELETE_TASK = gql`
  mutation DeleteTask($taskId: ID!) {
    deleteTask(taskId: $taskId) {
      deletedTaskId
      projectId
    }
  }
`

export const ADD_TASK_COMMENT = gql`
  mutation AddTaskComment($taskId: ID!, $content: String!, $authorEmail: String!) {
    addTaskComment(taskId: $taskId, content: $content, authorEmail: $authorEmail) {
      comment {
        id
        content
        authorEmail
        createdAt
      }
    }
  }
`

export const UPDATE_TASK_COMMENT = gql`
  mutation UpdateTaskComment($commentId: ID!, $content: String!) {
    updateTaskComment(commentId: $commentId, content: $content) {
      comment {
        id
        content
        authorEmail
        createdAt
      }
    }
  }
`

export const DELETE_TASK_COMMENT = gql`
  mutation DeleteTaskComment($commentId: ID!) {
    deleteTaskComment(commentId: $commentId) {
      deletedCommentId
      taskId
    }
  }
`
