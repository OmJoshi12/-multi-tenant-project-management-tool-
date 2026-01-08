import clsx from 'clsx'
import { useMemo, useState } from 'react'

import type { ApolloCache, FetchResult } from '@apollo/client'
import { useMutation, useQuery } from '@apollo/client'
import { motion } from 'framer-motion'
import { FolderKanban, Plus } from 'lucide-react'
import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import { Button } from '../components/Button'
import { CompletionRing } from '../components/CompletionRing'
import { EmptyState } from '../components/EmptyState'
import { ErrorBanner } from '../components/ErrorBanner'
import { FloatingField } from '../components/FloatingField'
import { Glass } from '../components/Glass'
import { Loader } from '../components/Loader'
import { Modal } from '../components/Modal'
import { ProjectCard } from '../components/ProjectCard'
import { ProjectCardSkeleton } from '../components/ProjectCardSkeleton'
import { ProgressBar } from '../components/ProgressBar'
import { StatusBadge } from '../components/StatusBadge'
import { useToast } from '../components/Toast'
import { CREATE_PROJECT, CREATE_TASK, DELETE_PROJECT, GET_PROJECTS, UPDATE_PROJECT } from '../lib/graphql'
import { fadeUp, stagger } from '../lib/motion'
import type { Project, ProjectStatus, TaskStatus } from '../lib/types'

type ProjectsData = {
  projects: Project[]
}

type CreateProjectData = {
  createProject: {
    project: Project
  }
}

type CreateProjectVars = {
  input: {
    name: string
    description?: string
    status?: string
    dueDate?: string
  }
}

type CreateTaskData = {
  createTask: {
    task: {
      id: string
    }
  }
}

type CreateTaskVars = {
  input: {
    projectId: string
    title: string
    description?: string
    status?: string
    assigneeEmail?: string
    dueDate?: string
  }
}

type StarterTemplate = 'none' | 'starter' | 'launch'

type UpdateProjectData = {
  updateProject: {
    project: Project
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

export function Dashboard() {
  const { data, loading, error, refetch } = useQuery<ProjectsData>(GET_PROJECTS)
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [createNudge, setCreateNudge] = useState(0)
  const [editOpen, setEditOpen] = useState(false)
  const [editing, setEditing] = useState<Project | null>(null)
  const [editName, setEditName] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editStatus, setEditStatus] = useState<ProjectStatus>('ACTIVE')
  const [editDueDate, setEditDueDate] = useState<string>('')

  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    if (params.get('create') !== '1') return
    setOpen(true)
    params.delete('create')
    navigate({ pathname: location.pathname, search: params.toString() ? `?${params.toString()}` : '' }, { replace: true })
  }, [location.pathname, location.search, navigate])

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [nameError, setNameError] = useState<string | null>(null)
  const [createStatus, setCreateStatus] = useState<ProjectStatus>('ACTIVE')
  const [createDueDate, setCreateDueDate] = useState<string>('')
  const [template, setTemplate] = useState<StarterTemplate>('starter')

  const [createProject, createState] = useMutation<CreateProjectData, CreateProjectVars>(
    CREATE_PROJECT,
    {
      update(
        cache: ApolloCache<unknown>,
        result: FetchResult<CreateProjectData>,
      ) {
        const created = result.data?.createProject.project
        if (!created) return
        cache.updateQuery<ProjectsData>({ query: GET_PROJECTS }, (existing) => {
          const prev = existing?.projects ?? []
          return { projects: [created, ...prev] }
        })
      },
      onCompleted() {
        toast({
          kind: 'success',
          title: 'Project created',
          description: 'Your workspace just got a little more organized.',
        })
      },
      onError(err) {
        toast({
          kind: 'error',
          title: 'Could not create project',
          description: err.message,
        })
      },
    },
  )

  const [createTask] = useMutation<CreateTaskData, CreateTaskVars>(CREATE_TASK, {
    onError(err) {
      toast({ kind: 'error', title: 'Could not create starter tasks', description: err.message })
    },
  })

  const [updateProject, updateState] = useMutation<UpdateProjectData, UpdateProjectVars>(UPDATE_PROJECT, {
    update(cache: ApolloCache<unknown>, result: FetchResult<UpdateProjectData>) {
      const updated = result.data?.updateProject.project
      if (!updated) return
      cache.updateQuery<ProjectsData>({ query: GET_PROJECTS }, (existing) => {
        const prev = existing?.projects ?? []
        return { projects: prev.map((p) => (p.id === updated.id ? { ...p, ...updated } : p)) }
      })
    },
    onCompleted() {
      toast({
        kind: 'success',
        title: 'Project updated',
        description: 'Changes saved across your workspace.',
      })
    },
    onError(err) {
      toast({
        kind: 'error',
        title: 'Could not update project',
        description: err.message,
      })
    },
  })

  const [deleteProject] = useMutation<DeleteProjectData, DeleteProjectVars>(DELETE_PROJECT, {
    update(cache: ApolloCache<unknown>, result: FetchResult<DeleteProjectData>) {
      const deletedId = result.data?.deleteProject.deletedProjectId
      if (!deletedId) return
      cache.updateQuery<ProjectsData>({ query: GET_PROJECTS }, (existing) => {
        const prev = existing?.projects ?? []
        return { projects: prev.filter((p) => p.id !== deletedId) }
      })
    },
    onCompleted() {
      toast({
        kind: 'success',
        title: 'Project deleted',
        description: 'Removed from your workspace.',
      })
    },
    onError(err) {
      toast({
        kind: 'error',
        title: 'Could not delete project',
        description: err.message,
      })
    },
  })

  const projects: Project[] = useMemo(() => data?.projects ?? [], [data])

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Glass tone="panel" className="overflow-hidden p-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <motion.div
              className="inline-flex items-center gap-2 rounded-full bg-black/[0.04] px-3 py-1 text-xs font-semibold text-ink-700 dark:bg-white/10 dark:text-white/80"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <span className="h-2 w-2 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 shadow-[0_0_18px_rgba(99,102,241,0.35)]" />
              Workspace dashboard
            </motion.div>

            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink-900 dark:text-white">
              Build momentum with{' '}
              <span className="bg-[length:200%_200%] bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 bg-clip-text text-transparent animate-gradientShift">
                ProjectFlow
              </span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-ink-600 dark:text-white/60">
              Projects, tasks, progress, and collaboration scoped to your organization,
              designed to feel like a real product.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" />
              New project
            </Button>
          </div>
        </div>
      </Glass>

      {loading ? (
        <div className="flex items-center justify-between">
          <Loader label="Fetching projects…" />
        </div>
      ) : null}
      {error ? <ErrorBanner message={error.message} /> : null}

      {!loading && !error && projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          description="Create your first project to unlock the kanban board, comments, and real-time progress."
          actionLabel="Create project"
          icon={<FolderKanban className="h-5 w-5" />}
          onAction={() => setOpen(true)}
        />
      ) : null}

      <motion.div
        variants={stagger}
        initial="initial"
        animate="animate"
        className="grid grid-cols-1 gap-4 md:grid-cols-2"
      >
        {loading
          ? Array.from({ length: 4 }).map((_, i: number) => (
              <motion.div key={i} variants={fadeUp}>
                <ProjectCardSkeleton />
              </motion.div>
            ))
          : projects.map((p: Project, idx: number) => (
              <motion.div key={p.id} variants={fadeUp}>
                <ProjectCard
                  project={p}
                  index={idx}
                  onEdit={(proj) => {
                    setEditing(proj)
                    setEditName(proj.name)
                    setEditDescription(proj.description ?? '')
                    setEditStatus(proj.status)
                    setEditDueDate(proj.dueDate ?? '')
                    setEditOpen(true)
                  }}
                  onDelete={async (proj) => {
                    const ok = window.confirm('Delete this project? This also deletes its tasks and comments.')
                    if (!ok) return
                    await deleteProject({ variables: { projectId: proj.id } })
                  }}
                />
              </motion.div>
            ))}
      </motion.div>

      <Modal
        open={editOpen}
        title="Edit project"
        onClose={() => {
          setEditOpen(false)
          setEditing(null)
          setEditName('')
          setEditDescription('')
          setEditStatus('ACTIVE')
          setEditDueDate('')
        }}
      >
        <form
          className="space-y-6"
          onSubmit={async (e) => {
            e.preventDefault()
            if (!editing) return
            await updateProject({
              variables: {
                input: {
                  projectId: editing.id,
                  name: editName,
                  description: editDescription,
                  status: editStatus,
                  ...(editDueDate.trim().length > 0 ? { dueDate: editDueDate } : {}),
                },
              },
            })
            setEditOpen(false)
          }}
        >
          <FloatingField
            label="Project name"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
          />
          <FloatingField
            label="Description"
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            multiline
            rows={6}
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-ink-700 dark:text-white/70">Status</div>
              <div className="grid grid-cols-3 gap-2">
                {(['ACTIVE', 'ON_HOLD', 'COMPLETED'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setEditStatus(s)}
                    className={clsx(
                      'rounded-2xl px-3 py-2 text-xs font-semibold ring-1 transition',
                      editStatus === s
                        ? 'bg-black/[0.05] text-ink-900 ring-black/10 shadow-[0_12px_40px_rgba(99,102,241,0.12)] dark:bg-white/10 dark:text-white dark:ring-white/10'
                        : 'bg-white/50 text-ink-700 ring-black/5 hover:bg-white/60 dark:bg-white/5 dark:text-white/70 dark:ring-white/10 dark:hover:bg-white/10',
                    )}
                  >
                    {s === 'ON_HOLD' ? 'On hold' : s === 'COMPLETED' ? 'Completed' : 'Active'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-ink-700 dark:text-white/70">Due date</div>
              <input
                type="date"
                value={editDueDate}
                onChange={(e) => setEditDueDate(e.target.value)}
                className={clsx(
                  'h-10 w-full rounded-2xl bg-white/70 px-3 text-sm text-ink-900 ring-1 ring-black/10 backdrop-blur-xl transition-all',
                  'focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:focus:ring-indigo-400/50',
                  'dark:bg-slate-700/60 dark:text-white dark:ring-white/20',
                )}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!editName || updateState.loading}>
              {updateState.loading ? 'Saving…' : 'Save'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={open}
        title="New project"
        variant="fullscreen"
        onClose={() => {
          setOpen(false)
          setName('')
          setDescription('')
          setNameError(null)
          setCreateStatus('ACTIVE')
          setCreateDueDate('')
          setTemplate('starter')
        }}
      >
        <form
          className="space-y-6"
          onSubmit={async (e) => {
            e.preventDefault()
            if (!name.trim()) {
              setNameError('Project name is required')
              setCreateNudge((v) => v + 1)
              return
            }
            setNameError(null)
            const res = await createProject({
              variables: {
                input: {
                  name,
                  description,
                  status: createStatus,
                  ...(createDueDate.trim().length > 0 ? { dueDate: createDueDate } : {}),
                },
              },
            })

            const createdProjectId = res.data?.createProject.project.id
            if (createdProjectId && template !== 'none') {
              const tasks: Array<{ title: string; status: TaskStatus }> =
                template === 'launch'
                  ? [
                      { title: 'Define scope & success metrics', status: 'DONE' },
                      { title: 'Create timeline & owners', status: 'DONE' },
                      { title: 'Draft high-fidelity mockups', status: 'IN_PROGRESS' },
                      { title: 'Implement core UI states', status: 'TODO' },
                      { title: 'Wire GraphQL + cache updates', status: 'TODO' },
                      { title: 'QA edge cases + ship', status: 'TODO' },
                    ]
                  : [
                      { title: 'Define scope', status: 'DONE' },
                      { title: 'Design first pass', status: 'IN_PROGRESS' },
                      { title: 'Build core UI', status: 'TODO' },
                      { title: 'Add motion + polish', status: 'TODO' },
                      { title: 'QA + finalize', status: 'TODO' },
                    ]

              for (const t of tasks) {
                await createTask({
                  variables: {
                    input: {
                      projectId: createdProjectId,
                      title: t.title,
                      status: t.status,
                    },
                  },
                })
              }
            }

            await refetch()
            setOpen(false)
            setName('')
            setDescription('')
          }}
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 rounded-full bg-black/[0.04] px-3 py-1 text-xs font-semibold text-ink-700 dark:bg-white/10 dark:text-white/80">
                  <span className="h-2 w-2 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 shadow-[0_0_18px_rgba(99,102,241,0.35)]" />
                  Create
                </div>
                <div className="text-2xl font-semibold tracking-tight text-ink-900 dark:text-white">
                  Kickstart a new project
                </div>
                <div className="text-sm text-ink-600 dark:text-white/60">
                  Give it a clear name and a short brief. Everything else can evolve on the kanban.
                </div>
              </div>

              <motion.div
                key={createNudge}
                initial={false}
                animate={nameError ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
                transition={{ duration: 0.28 }}
                className="space-y-4"
              >
                <FloatingField
                  label="Project name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    if (nameError) setNameError(null)
                  }}
                  error={nameError}
                />
                <FloatingField
                  label="Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  multiline
                  rows={7}
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-ink-700 dark:text-white/70">Status</div>
                    <div className="grid grid-cols-3 gap-2">
                      {(['ACTIVE', 'ON_HOLD', 'COMPLETED'] as const).map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setCreateStatus(s)}
                          className={clsx(
                            'rounded-2xl px-3 py-2 text-xs font-semibold ring-1 transition',
                            createStatus === s
                              ? 'bg-black/[0.05] text-ink-900 ring-black/10 shadow-[0_12px_40px_rgba(99,102,241,0.12)] dark:bg-white/10 dark:text-white dark:ring-white/10'
                              : 'bg-white/50 text-ink-700 ring-black/5 hover:bg-white/60 dark:bg-white/5 dark:text-white/70 dark:ring-white/10 dark:hover:bg-white/10',
                          )}
                        >
                          {s === 'ON_HOLD' ? 'On hold' : s === 'COMPLETED' ? 'Completed' : 'Active'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-ink-700 dark:text-white/70">Due date</div>
                    <input
                      type="date"
                      value={createDueDate}
                      onChange={(e) => setCreateDueDate(e.target.value)}
                      className={clsx(
                        'h-10 w-full rounded-2xl bg-white/70 px-3 text-sm text-ink-900 ring-1 ring-black/10 backdrop-blur-xl transition-all',
                        'focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:focus:ring-indigo-400/50',
                        'dark:bg-slate-700/60 dark:text-white dark:ring-white/20',
                      )}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-ink-700 dark:text-white/70">Starter template</div>
                  <div className="grid grid-cols-3 gap-2">
                    {([
                      { id: 'none', label: 'Empty' },
                      { id: 'starter', label: 'Starter' },
                      { id: 'launch', label: 'Launch' },
                    ] as const).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setTemplate(opt.id)}
                        className={clsx(
                          'rounded-2xl px-3 py-2 text-xs font-semibold ring-1 transition',
                          template === opt.id
                            ? 'bg-black/[0.05] text-ink-900 ring-black/10 shadow-[0_12px_40px_rgba(99,102,241,0.12)] dark:bg-white/10 dark:text-white dark:ring-white/10'
                            : 'bg-white/50 text-ink-700 ring-black/5 hover:bg-white/60 dark:bg-white/5 dark:text-white/70 dark:ring-white/10 dark:hover:bg-white/10',
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <div className="text-xs text-ink-600 dark:text-white/60">
                    Starter templates create tasks automatically so your dashboard progress isn’t stuck at 0%.
                  </div>
                </div>
              </motion.div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <div className="text-xs text-ink-600 dark:text-white/60">
                  Workspace is selected in the top-right.
                </div>
                <div className="flex items-center gap-2">
                  <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={!name || createState.loading}
                    className="h-11 px-5"
                  >
                    {createState.loading ? 'Creating…' : 'Create project'}
                  </Button>
                </div>
              </div>
            </div>

            <div className="hidden lg:block">
              <Glass className="h-full p-6" tone="subtle">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold text-ink-900 dark:text-white">Live preview</div>
                    <div className="mt-1 text-sm text-ink-600 dark:text-white/60">
                      This is how it’ll appear in your dashboard.
                    </div>
                  </div>
                  <CompletionRing
                    value={
                      template === 'none'
                        ? 0
                        : template === 'launch'
                          ? Math.round((2 / 6) * 100)
                          : Math.round((1 / 5) * 100)
                    }
                  />
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 8, filter: 'blur(8px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="mt-5"
                >
                  <div className="rounded-3xl bg-white/50 p-5 ring-1 ring-black/5 backdrop-blur-xl dark:bg-slate-800/40 dark:ring-white/10">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <div className="truncate text-base font-semibold text-ink-900 dark:text-white">
                            {name.trim() || 'Project name'}
                          </div>
                          <StatusBadge status={createStatus} />
                        </div>
                        <div className="mt-1 line-clamp-2 text-sm text-ink-600 dark:text-white/60">
                          {description.trim() || 'Description…'}
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 space-y-2">
                      <div className="flex items-center justify-between text-xs text-ink-600 dark:text-white/60">
                        <div>Progress</div>
                        <div>
                          {template === 'none'
                            ? '0%'
                            : template === 'launch'
                              ? `${Math.round((2 / 6) * 100)}%`
                              : `${Math.round((1 / 5) * 100)}%`}
                        </div>
                      </div>
                      <ProgressBar
                        value={
                          template === 'none'
                            ? 0
                            : template === 'launch'
                              ? Math.round((2 / 6) * 100)
                              : Math.round((1 / 5) * 100)
                        }
                      />
                    </div>
                  </div>
                </motion.div>

                <div className="mt-4 text-xs text-ink-600 dark:text-white/60">
                  Tip: add tasks in the project detail page to see the progress ring animate.
                </div>
              </Glass>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  )
}
