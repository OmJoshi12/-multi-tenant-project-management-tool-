import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

import type { ApolloCache, FetchResult } from '@apollo/client'
import { useMutation, useQuery } from '@apollo/client'
import {
  DndContext,
  DragOverlay,
  type DragEndEvent,
  type DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { SortableContext, arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { motion } from 'framer-motion'
import { ArrowLeft, Pencil, Plus, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { Button } from '../components/Button'
import { CommentsPanel } from '../components/CommentsPanel'
import { ConfettiBurst } from '../components/ConfettiBurst'
import { ErrorBanner } from '../components/ErrorBanner'
import { FloatingField } from '../components/FloatingField'
import { Glass } from '../components/Glass'
import { Loader } from '../components/Loader'
import { Modal } from '../components/Modal'
import { ProgressBar } from '../components/ProgressBar'
import { StatusBadge } from '../components/StatusBadge'
import { SortableTaskCard } from '../components/SortableTaskCard'
import { TaskCard } from '../components/TaskCard'
import { useToast } from '../components/Toast'
import {
  ADD_TASK_COMMENT,
  CREATE_TASK,
  DELETE_PROJECT,
  DELETE_TASK,
  DELETE_TASK_COMMENT,
  GET_PROJECT,
  GET_PROJECTS,
  GET_TASK_COMMENTS,
  UPDATE_PROJECT,
  UPDATE_TASK_COMMENT,
  UPDATE_TASK,
  UPDATE_TASK_STATUS,
} from '../lib/graphql'
import type { Project, Task, TaskComment, TaskStatus } from '../lib/types'

type ProjectData = {
  project: Project & { tasks: Task[] }
}

type TaskCommentsData = {
  taskComments: TaskComment[]
}

type CreateTaskData = {
  createTask: {
    task: Task
  }
}

type CreateTaskVars = {
  input: {
    projectId: string
    title: string
    description?: string
    status?: string
    assigneeEmail?: string
  }
}

type UpdateTaskStatusData = {
  updateTaskStatus: {
    task: Pick<Task, 'id' | 'status'> & { __typename?: string }
  }
}

type UpdateTaskStatusVars = {
  taskId: string
  status: string
}

type UpdateTaskData = {
  updateTask: {
    task: Pick<Task, 'id' | 'title' | 'description' | 'assigneeEmail' | 'dueDate'> & {
      __typename?: string
    }
  }
}

type UpdateTaskVars = {
  input: {
    taskId: string
    title?: string
    description?: string
    assigneeEmail?: string
    dueDate?: string
  }
}

type AddCommentData = {
  addTaskComment: {
    comment: TaskComment & { __typename?: string }
  }
}

type AddCommentVars = {
  taskId: string
  content: string
  authorEmail: string
}

type UpdateCommentData = {
  updateTaskComment: {
    comment: TaskComment & { __typename?: string }
  }
}

type UpdateCommentVars = {
  commentId: string
  content: string
}

type DeleteCommentData = {
  deleteTaskComment: {
    deletedCommentId: string
    taskId: string
  }
}

type DeleteCommentVars = {
  commentId: string
}

type UpdateProjectData = {
  updateProject: {
    project: Project & { __typename?: string }
  }
}

type UpdateProjectVars = {
  input: {
    projectId: string
    name?: string
    description?: string
    status?: string
    dueDate?: string
  }
}

type DeleteProjectData = {
  deleteProject: {
    deletedProjectId: string
  }
}

type DeleteProjectVars = {
  projectId: string
}

type DeleteTaskData = {
  deleteTask: {
    deletedTaskId: string
    projectId: string
  }
}

type DeleteTaskVars = {
  taskId: string
}

function computeProjectStats(tasks: Task[]): Pick<Project, 'taskCount' | 'completedTasks' | 'completionPercentage'> {
  const taskCount = tasks.length
  const completedTasks = tasks.filter((t) => t.status === 'DONE').length
  const completionPercentage = taskCount ? (completedTasks / taskCount) * 100 : 0
  return { taskCount, completedTasks, completionPercentage }
}

function tasksFromCache(cache: ApolloCache<unknown>, projectId: string): Task[] {
  const existing = cache.readQuery<ProjectData>({ query: GET_PROJECT, variables: { projectId } })
  return existing?.project?.tasks ?? []
}

const STATUSES: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE']

function columnId(status: TaskStatus): string {
  return `column:${status}`
}

function statusFromColumnId(id: string): TaskStatus | null {
  if (!id.startsWith('column:')) return null
  const raw = id.slice('column:'.length)
  return (STATUSES as string[]).includes(raw) ? (raw as TaskStatus) : null
}

function findStatusForTaskId(tasks: Task[], taskId: string): TaskStatus | null {
  const t = tasks.find((x) => x.id === taskId)
  return t ? t.status : null
}

function KanbanColumn({
  status,
  title,
  count,
  children,
}: {
  status: TaskStatus
  title: string
  count: number
  children: ReactNode
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: columnId(status),
    data: { status },
  })

  return (
    <Glass ref={setNodeRef} className="p-4" tone="card">
      <div className="mb-3 flex items-center justify-between">
        <div className="text-sm font-semibold text-ink-900 dark:text-white">{title}</div>
        <div className="text-xs text-ink-600 dark:text-white/60">{count}</div>
      </div>

      <div
        className={
          isOver
            ? 'rounded-3xl ring-2 ring-indigo-500/25 bg-black/[0.02] p-2 transition dark:bg-white/5'
            : 'rounded-3xl p-2'
        }
      >
        {children}
      </div>
    </Glass>
  )
}

export function ProjectDetail() {
  const params = useParams()
  const projectId = params.id ? decodeURIComponent(params.id) : ''

  const navigate = useNavigate()

  const { toast } = useToast()

  const { data, loading, error } = useQuery<ProjectData>(GET_PROJECT, {
    variables: { projectId },
    skip: !projectId,
  })

  const project = data?.project
  const tasks: Task[] = useMemo(() => project?.tasks ?? [], [project])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const [taskModal, setTaskModal] = useState(false)
  const [taskTitle, setTaskTitle] = useState('')
  const [taskDesc, setTaskDesc] = useState('')
  const [assigneeEmail, setAssigneeEmail] = useState('')

  const [activeDragId, setActiveDragId] = useState<string | null>(null)
  const [orderByStatus, setOrderByStatus] = useState<Record<TaskStatus, string[]>>({
    TODO: [],
    IN_PROGRESS: [],
    DONE: [],
  })

  const [confettiKey, setConfettiKey] = useState(0)
  const prevCompletionRef = useRef<number | null>(null)

  const [activeTaskId, setActiveTaskId] = useState<string | null>(null)
  const [comment, setComment] = useState('')
  const [authorEmail, setAuthorEmail] = useState('')

  const [editOpen, setEditOpen] = useState(false)
  const [editTaskId, setEditTaskId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDesc, setEditDesc] = useState('')
  const [editAssignee, setEditAssignee] = useState('')

  const [editProjectOpen, setEditProjectOpen] = useState(false)
  const [projectName, setProjectName] = useState('')
  const [projectDescription, setProjectDescription] = useState('')

  const commentsQuery = useQuery<TaskCommentsData>(GET_TASK_COMMENTS, {
    variables: activeTaskId ? { taskId: activeTaskId } : undefined,
    skip: !activeTaskId,
  })

  const [createTask, createTaskState] = useMutation<CreateTaskData, CreateTaskVars>(
    CREATE_TASK,
    {
      update(
        cache: ApolloCache<unknown>,
        result: FetchResult<CreateTaskData>,
      ) {
        const created = result.data?.createTask.task
        if (!created || !projectId) return

        cache.updateQuery<ProjectData>(
          { query: GET_PROJECT, variables: { projectId } },
          (existing: ProjectData | null | undefined) => {
            if (!existing?.project) return existing
            const nextTasks = [created, ...existing.project.tasks]
            const nextStats = computeProjectStats(nextTasks)
            return {
              project: {
                ...existing.project,
                ...nextStats,
                tasks: nextTasks,
              },
            }
          },
        )

        cache.updateQuery<{ projects: Project[] }>(
          { query: GET_PROJECTS },
          (existing) => {
            const prev = existing?.projects ?? []
            return {
              projects: prev.map((p) => (p.id === projectId ? { ...p, ...computeProjectStats([...tasks, created]) } : p)),
            }
          },
        )
      },
      onCompleted() {
        toast({
          kind: 'success',
          title: 'Task created',
          description: 'Dropped into your board with zero friction.',
        })
      },
      onError(err) {
        toast({
          kind: 'error',
          title: 'Could not create task',
          description: err.message,
        })
      },
    },
  )

  const [updateComment] = useMutation<UpdateCommentData, UpdateCommentVars>(UPDATE_TASK_COMMENT, {
    update(cache: ApolloCache<unknown>, result: FetchResult<UpdateCommentData>, ctx: { variables?: UpdateCommentVars }) {
      const updated = result.data?.updateTaskComment.comment
      const commentId = ctx.variables?.commentId
      if (!updated || !commentId) return
      const taskId = activeTaskId
      if (!taskId) return

      cache.updateQuery<TaskCommentsData>(
        { query: GET_TASK_COMMENTS, variables: { taskId } },
        (existing) => {
          const prev = existing?.taskComments ?? []
          return { taskComments: prev.map((c) => (c.id === commentId ? { ...c, ...updated } : c)) }
        },
      )
    },
  })

  const [deleteComment] = useMutation<DeleteCommentData, DeleteCommentVars>(DELETE_TASK_COMMENT, {
    update(cache: ApolloCache<unknown>, result: FetchResult<DeleteCommentData>) {
      const deletedId = result.data?.deleteTaskComment.deletedCommentId
      const taskId = result.data?.deleteTaskComment.taskId
      if (!deletedId || !taskId) return

      cache.updateQuery<TaskCommentsData>(
        { query: GET_TASK_COMMENTS, variables: { taskId } },
        (existing) => {
          const prev = existing?.taskComments ?? []
          return { taskComments: prev.filter((c) => c.id !== deletedId) }
        },
      )
    },
  })

  const [updateTaskStatus] = useMutation<UpdateTaskStatusData, UpdateTaskStatusVars>(
    UPDATE_TASK_STATUS,
    {
      update(
        cache: ApolloCache<unknown>,
        result: FetchResult<UpdateTaskStatusData>,
      ) {
        const updated = result.data?.updateTaskStatus.task
        if (!updated || !projectId) return
        cache.updateQuery<ProjectData>(
          { query: GET_PROJECT, variables: { projectId } },
          (existing: ProjectData | null | undefined) => {
            if (!existing?.project) return existing
            const nextTasks = existing.project.tasks.map((t: Task) =>
              t.id === updated.id ? { ...t, ...updated } : t,
            )
            const nextStats = computeProjectStats(nextTasks)
            return {
              project: {
                ...existing.project,
                ...nextStats,
                tasks: nextTasks,
              },
            }
          },
        )

        cache.updateQuery<{ projects: Project[] }>(
          { query: GET_PROJECTS },
          (existing) => {
            const prev = existing?.projects ?? []
            const nextTasks = tasksFromCache(cache, projectId)
            return {
              projects: prev.map((p) =>
                p.id === projectId ? { ...p, ...computeProjectStats(nextTasks) } : p,
              ),
            }
          },
        )
      },
      onError(err) {
        toast({
          kind: 'error',
          title: 'Could not update status',
          description: err.message,
        })
      },
    },
  )

  const [updateTask, updateTaskState] = useMutation<UpdateTaskData, UpdateTaskVars>(
    UPDATE_TASK,
    {
      update(
        cache: ApolloCache<unknown>,
        result: FetchResult<UpdateTaskData>,
      ) {
        const updated = result.data?.updateTask.task
        if (!updated || !projectId) return
        cache.updateQuery<ProjectData>(
          { query: GET_PROJECT, variables: { projectId } },
          (existing: ProjectData | null | undefined) => {
            if (!existing?.project) return existing
            return {
              project: {
                ...existing.project,
                tasks: existing.project.tasks.map((t: Task) =>
                  t.id === updated.id ? { ...t, ...updated } : t,
                ),
              },
            }
          },
        )
      },
    },
  )

  const [deleteTask] = useMutation<DeleteTaskData, DeleteTaskVars>(DELETE_TASK, {
    update(cache: ApolloCache<unknown>, result: FetchResult<DeleteTaskData>) {
      const deletedTaskId = result.data?.deleteTask.deletedTaskId
      const deletedProjectId = result.data?.deleteTask.projectId
      if (!deletedTaskId || !deletedProjectId) return

      cache.updateQuery<ProjectData>(
        { query: GET_PROJECT, variables: { projectId: deletedProjectId } },
        (existing) => {
          if (!existing?.project) return existing
          const nextTasks = existing.project.tasks.filter((t) => t.id !== deletedTaskId)
          const nextStats = computeProjectStats(nextTasks)
          return { project: { ...existing.project, ...nextStats, tasks: nextTasks } }
        },
      )

      cache.updateQuery<{ projects: Project[] }>(
        { query: GET_PROJECTS },
        (existing) => {
          const prev = existing?.projects ?? []
          const nextTasks = tasksFromCache(cache, deletedProjectId)
          return {
            projects: prev.map((p) =>
              p.id === deletedProjectId
                ? { ...p, ...computeProjectStats(nextTasks) }
                : p,
            ),
          }
        },
      )
    },
  })

  const [updateProject, updateProjectState] = useMutation<UpdateProjectData, UpdateProjectVars>(
    UPDATE_PROJECT,
    {
      update(cache: ApolloCache<unknown>, result: FetchResult<UpdateProjectData>) {
        const updated = result.data?.updateProject.project
        if (!updated) return
        cache.updateQuery<{ projects: Project[] }>({ query: GET_PROJECTS }, (existing) => {
          const prev = existing?.projects ?? []
          return { projects: prev.map((p) => (p.id === updated.id ? { ...p, ...updated } : p)) }
        })
      },
    },
  )

  const [deleteProject, deleteProjectState] = useMutation<DeleteProjectData, DeleteProjectVars>(
    DELETE_PROJECT,
    {
      update(cache: ApolloCache<unknown>, result: FetchResult<DeleteProjectData>) {
        const deletedId = result.data?.deleteProject.deletedProjectId
        if (!deletedId) return
        cache.updateQuery<{ projects: Project[] }>({ query: GET_PROJECTS }, (existing) => {
          const prev = existing?.projects ?? []
          return { projects: prev.filter((p) => p.id !== deletedId) }
        })
      },
      onCompleted() {
        navigate('/', { replace: true })
      },
    },
  )

  const [addComment, addCommentState] = useMutation<AddCommentData, AddCommentVars>(
    ADD_TASK_COMMENT,
    {
      update(
        cache: ApolloCache<unknown>,
        result: FetchResult<AddCommentData>,
        ctx: { variables?: AddCommentVars },
      ) {
        const created = result.data?.addTaskComment.comment
        const taskId = ctx.variables?.taskId
        if (!created || !taskId) return

        cache.updateQuery<TaskCommentsData>(
          { query: GET_TASK_COMMENTS, variables: { taskId } },
          (existing: TaskCommentsData | null | undefined) => {
            const prev = existing?.taskComments ?? []
            return { taskComments: [...prev, created] }
          },
        )
      },
    },
  )

  if (loading) return <Loader label="Loading project…" />
  if (error) return <ErrorBanner message={error.message} />
  if (!project) return <ErrorBanner message="Project not found" />

  const comments: TaskComment[] = commentsQuery.data?.taskComments ?? []
  const activeTask = activeTaskId ? tasks.find((t: Task) => t.id === activeTaskId) : null
  const doneCount = tasks.filter((t: Task) => t.status === 'DONE').length
  const inProgressCount = tasks.filter((t: Task) => t.status === 'IN_PROGRESS').length

  const tasksById = useMemo(() => {
    const map = new Map<string, Task>()
    for (const t of tasks) map.set(t.id, t)
    return map
  }, [tasks])

  const syncedOrder = useMemo(() => {
    const next: Record<TaskStatus, string[]> = { TODO: [], IN_PROGRESS: [], DONE: [] }
    for (const status of STATUSES) {
      const desired = orderByStatus[status]
      const existingInStatus = tasks.filter((t) => t.status === status).map((t) => t.id)
      const existingSet = new Set(existingInStatus)
      const kept = desired.filter((id) => existingSet.has(id))
      const missing = existingInStatus.filter((id) => !kept.includes(id))
      next[status] = [...kept, ...missing]
    }
    return next
  }, [orderByStatus, tasks])

  const columnItems = syncedOrder

  useEffect(() => {
    const prev = prevCompletionRef.current
    const current = project.completionPercentage
    prevCompletionRef.current = current
    if (prev === null) return
    if (prev < 100 && current >= 100) {
      setConfettiKey((k) => k + 1)
    }
  }, [project.completionPercentage])

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <ConfettiBurst fireKey={confettiKey} />
      <Glass tone="panel" className="overflow-hidden p-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-sm font-semibold text-ink-700 transition hover:bg-black/[0.04] dark:text-white/80 dark:hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>

            <div className="mt-3 flex items-center gap-2">
              <h1 className="text-3xl font-semibold tracking-tight text-ink-900 dark:text-white">
                {project.name}
              </h1>
              <StatusBadge status={project.status} />
            </div>
            <p className="mt-2 max-w-2xl text-sm text-ink-600 dark:text-white/60">
              {project.description || '—'}
            </p>

            <div className="mt-4 max-w-xl">
              <ProgressBar value={project.completionPercentage} />
              <div className="mt-1 text-xs text-ink-600 dark:text-white/60">
                {project.completedTasks}/{project.taskCount} done ·{' '}
                {Math.round(project.completionPercentage)}%
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                setEditProjectOpen(true)
                setProjectName(project.name)
                setProjectDescription(project.description)
              }}
            >
              <Pencil className="h-4 w-4" />
              Edit
            </Button>
            <Button
              variant="secondary"
              onClick={async () => {
                const ok = window.confirm('Delete this project? This will remove all tasks and comments.')
                if (!ok) return
                await deleteProject({ variables: { projectId } })
              }}
              disabled={deleteProjectState.loading}
            >
              <Trash2 className="h-4 w-4" />
              {deleteProjectState.loading ? 'Deleting…' : 'Delete'}
            </Button>
            <Button onClick={() => setTaskModal(true)}>
              <Plus className="h-4 w-4" />
              New task
            </Button>
          </div>
        </div>
      </Glass>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Glass className="p-4" tone="card">
          <div className="text-xs font-semibold text-ink-600 dark:text-white/60">Tasks</div>
          <div className="mt-2 text-2xl font-semibold text-ink-900 dark:text-white">{tasks.length}</div>
        </Glass>
        <Glass className="p-4" tone="card">
          <div className="text-xs font-semibold text-ink-600 dark:text-white/60">In progress</div>
          <div className="mt-2 text-2xl font-semibold text-ink-900 dark:text-white">{inProgressCount}</div>
        </Glass>
        <Glass className="p-4" tone="card">
          <div className="text-xs font-semibold text-ink-600 dark:text-white/60">Done</div>
          <div className="mt-2 text-2xl font-semibold text-ink-900 dark:text-white">{doneCount}</div>
        </Glass>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={({ active }: DragStartEvent) => {
          setActiveDragId(String(active.id))
        }}
        onDragEnd={async ({ active, over }: DragEndEvent) => {
          setActiveDragId(null)
          if (!over) return

          const activeId = String(active.id)
          const overId = String(over.id)

          const fromStatus = findStatusForTaskId(tasks, activeId)
          const overStatusFromColumn = statusFromColumnId(overId)
          const overStatusFromTask = findStatusForTaskId(tasks, overId)
          const toStatus = overStatusFromColumn ?? overStatusFromTask

          if (!fromStatus || !toStatus) return

          if (fromStatus === toStatus) {
            const current = columnItems[toStatus]
            const oldIndex = current.indexOf(activeId)
            const newIndex = current.indexOf(overId)
            if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return
            setOrderByStatus((prev) => ({
              ...prev,
              [toStatus]: arrayMove(current, oldIndex, newIndex),
            }))
            return
          }

          const fromIds = columnItems[fromStatus]
          const toIds = columnItems[toStatus]
          const nextFrom = fromIds.filter((id) => id !== activeId)
          const insertAt = overStatusFromColumn ? toIds.length : Math.max(0, toIds.indexOf(overId))
          const nextTo = [...toIds]
          nextTo.splice(insertAt, 0, activeId)
          setOrderByStatus((prev) => ({
            ...prev,
            [fromStatus]: nextFrom,
            [toStatus]: nextTo,
          }))

          await updateTaskStatus({
            variables: { taskId: activeId, status: toStatus },
            optimisticResponse: {
              updateTaskStatus: {
                task: {
                  id: activeId,
                  status: toStatus,
                },
              },
            },
          })
        }}
        onDragCancel={() => setActiveDragId(null)}
      >
        <motion.div layout className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {STATUSES.map((status) => (
            <SortableContext key={status} items={columnItems[status]}>
              <KanbanColumn
                status={status}
                title={status
                  .split('_')
                  .map((s) => s.slice(0, 1) + s.slice(1).toLowerCase())
                  .join(' ')}
                count={tasks.filter((t) => t.status === status).length}
              >
                <motion.div layout className="space-y-3">
                  {columnItems[status]
                    .map((id) => tasksById.get(id))
                    .filter((t): t is Task => Boolean(t))
                    .map((t) => (
                      <SortableTaskCard
                        key={t.id}
                        task={t}
                        onOpenComments={() => setActiveTaskId(t.id)}
                        onEdit={() => {
                          setEditOpen(true)
                          setEditTaskId(t.id)
                          setEditTitle(t.title)
                          setEditDesc(t.description)
                          setEditAssignee(t.assigneeEmail)
                        }}
                        onChangeStatus={async (next: TaskStatus) => {
                          await updateTaskStatus({
                            variables: { taskId: t.id, status: next },
                            optimisticResponse: {
                              updateTaskStatus: {
                                task: {
                                  id: t.id,
                                  status: next,
                                },
                              },
                            },
                          })
                        }}
                        onDelete={async () => {
                          const ok = window.confirm('Delete this task?')
                          if (!ok) return
                          await deleteTask({ variables: { taskId: t.id } })
                        }}
                      />
                    ))}
                </motion.div>
              </KanbanColumn>
            </SortableContext>
          ))}
        </motion.div>

        <DragOverlay>
          {activeDragId ? (
            (() => {
              const t = tasksById.get(activeDragId)
              if (!t) return null
              return (
                <div className="w-[min(520px,92vw)]">
                  <TaskCard
                    task={t}
                    onOpenComments={() => {}}
                    onEdit={() => {}}
                    onChangeStatus={() => {}}
                  />
                </div>
              )
            })()
          ) : null}
        </DragOverlay>
      </DndContext>

      <Modal
        open={editProjectOpen}
        title="Edit project"
        onClose={() => setEditProjectOpen(false)}
      >
        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault()
            await updateProject({
              variables: {
                input: {
                  projectId,
                  name: projectName,
                  description: projectDescription,
                },
              },
            })
            setEditProjectOpen(false)
          }}
        >
          <FloatingField label="Name" value={projectName} onChange={(e) => setProjectName(e.target.value)} />
          <FloatingField
            label="Description"
            value={projectDescription}
            onChange={(e) => setProjectDescription(e.target.value)}
            multiline
            rows={5}
          />
          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setEditProjectOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!projectName || updateProjectState.loading}>
              {updateProjectState.loading ? 'Saving…' : 'Save'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={editOpen}
        title="Edit task"
        onClose={() => {
          setEditOpen(false)
          setEditTaskId(null)
        }}
      >
        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault()
            if (!editTaskId) return
            await updateTask({
              variables: {
                input: {
                  taskId: editTaskId,
                  title: editTitle,
                  description: editDesc,
                  assigneeEmail: editAssignee,
                },
              },
              optimisticResponse: {
                updateTask: {
                  task: {
                    id: editTaskId,
                    title: editTitle,
                    description: editDesc,
                    assigneeEmail: editAssignee,
                    dueDate: null,
                  },
                },
              },
            })
            setEditOpen(false)
            setEditTaskId(null)
          }}
        >
          <FloatingField label="Title" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
          <FloatingField
            label="Assignee email"
            value={editAssignee}
            onChange={(e) => setEditAssignee(e.target.value)}
            placeholder="name@company.com"
          />
          <FloatingField
            label="Description"
            value={editDesc}
            onChange={(e) => setEditDesc(e.target.value)}
            multiline
            rows={5}
          />
          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setEditOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!editTitle || updateTaskState.loading}>
              {updateTaskState.loading ? 'Saving…' : 'Save'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={taskModal}
        title="Create task"
        onClose={() => {
          setTaskModal(false)
          setTaskTitle('')
          setTaskDesc('')
          setAssigneeEmail('')
        }}
      >
        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault()
            await createTask({
              variables: {
                input: {
                  projectId,
                  title: taskTitle,
                  description: taskDesc,
                  status: 'TODO',
                  assigneeEmail: assigneeEmail || undefined,
                },
              },
            })
            setTaskModal(false)
            setTaskTitle('')
            setTaskDesc('')
            setAssigneeEmail('')
          }}
        >
          <FloatingField label="Title" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} />
          <FloatingField
            label="Assignee email"
            value={assigneeEmail}
            onChange={(e) => setAssigneeEmail(e.target.value)}
            placeholder="name@company.com"
          />
          <FloatingField
            label="Description"
            value={taskDesc}
            onChange={(e) => setTaskDesc(e.target.value)}
            multiline
            rows={5}
          />
          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setTaskModal(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!taskTitle || createTaskState.loading}>
              {createTaskState.loading ? 'Creating…' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>

      <CommentsPanel
        open={Boolean(activeTaskId)}
        taskId={activeTaskId ?? ''}
        title={activeTask?.title}
        comments={comments}
        loading={commentsQuery.loading}
        errorMessage={commentsQuery.error?.message ?? null}
        onEditComment={async (commentId, content) => {
          if (!activeTaskId) return
          await updateComment({
            variables: { commentId, content },
            optimisticResponse: {
              updateTaskComment: {
                comment: {
                  id: commentId,
                  content,
                  authorEmail: comments.find((c) => c.id === commentId)?.authorEmail ?? 'user@company.com',
                  createdAt: comments.find((c) => c.id === commentId)?.createdAt ?? new Date().toISOString(),
                },
              },
            },
          })
        }}
        onDeleteComment={async (commentId) => {
          await deleteComment({
            variables: { commentId },
            optimisticResponse: {
              deleteTaskComment: {
                deletedCommentId: commentId,
                taskId: activeTaskId ?? '',
              },
            },
          })
        }}
        authorEmail={authorEmail}
        onAuthorEmailChange={setAuthorEmail}
        comment={comment}
        onCommentChange={setComment}
        posting={addCommentState.loading}
        onClose={() => {
          setActiveTaskId(null)
          setComment('')
        }}
        onSubmit={async () => {
          if (!activeTaskId) return
          if (!comment.trim()) return
          await addComment({
            variables: {
              taskId: activeTaskId,
              content: comment,
              authorEmail: authorEmail || 'user@company.com',
            },
            optimisticResponse: {
              addTaskComment: {
                comment: {
                  id: `tmp-${Math.random().toString(16).slice(2)}`,
                  content: comment,
                  authorEmail: authorEmail || 'user@company.com',
                  createdAt: new Date().toISOString(),
                },
              },
            },
          })
          setComment('')
        }}
      />
    </div>
  )
}
