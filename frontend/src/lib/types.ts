export type ProjectStatus = 'ACTIVE' | 'COMPLETED' | 'ON_HOLD'
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE'

export interface Project {
  id: string
  name: string
  description: string
  status: ProjectStatus
  taskCount: number
  completedTasks: number
  completionPercentage: number
  dueDate?: string | null
  createdAt: string
}

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  assigneeEmail: string
  dueDate?: string | null
  createdAt: string
}

export interface TaskComment {
  id: string
  content: string
  authorEmail: string
  createdAt: string
}
