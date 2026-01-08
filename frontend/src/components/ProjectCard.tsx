import { motion } from 'framer-motion'
import { Pencil, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import type { Project } from '../lib/types'
import { CompletionRing } from './CompletionRing'
import { Glass } from './Glass'
import { IconButton } from './IconButton'
import { ProgressBar } from './ProgressBar'
import { StatusBadge } from './StatusBadge'

type Props = {
  project: Project
  index: number
  onEdit?: (project: Project) => void
  onDelete?: (project: Project) => void
}

export function ProjectCard({ project, index, onEdit, onDelete }: Props) {
  const navigate = useNavigate()
  const due = project.dueDate ? new Date(project.dueDate) : null

  const handleClick = () => {
    navigate(`/projects/${encodeURIComponent(project.id)}`)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: index * 0.04 }}
    >
      <Glass
        className="group relative cursor-pointer overflow-hidden p-5 transition-all duration-200 hover:scale-[1.02] hover:shadow-[0_20px_60px_rgba(15,23,42,0.15)] dark:hover:shadow-[0_20px_60px_rgba(99,102,241,0.25)]"
        tone="card"
        onClick={handleClick}
      >
        <div className="absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100">
          <div className="absolute -inset-24 bg-gradient-to-br from-indigo-500/15 via-violet-500/10 to-cyan-500/15 blur-2xl" />
        </div>

        <div className="relative">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-base font-semibold text-ink-900 dark:text-white">
                  {project.name}
                </h2>
                <StatusBadge status={project.status} />
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-ink-600 dark:text-white/60">
                {project.description || '—'}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-ink-600 dark:text-white/70">
                <div className="rounded-full bg-black/[0.04] px-2 py-1 dark:bg-white/10 dark:ring-1 dark:ring-white/10">
                  {project.completedTasks}/{project.taskCount} done
                </div>
                {due ? (
                  <div className="rounded-full bg-black/[0.04] px-2 py-1 dark:bg-white/10 dark:ring-1 dark:ring-white/10">
                    Due {due.toLocaleDateString()}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="flex flex-col items-end gap-3">
              {onEdit || onDelete ? (
                <div className="flex items-center gap-2">
                  {onEdit ? (
                    <IconButton
                      tone="ghost"
                      aria-label="Edit project"
                      onClick={(e) => {
                        e.stopPropagation()
                        onEdit(project)
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </IconButton>
                  ) : null}
                  {onDelete ? (
                    <IconButton
                      tone="ghost"
                      aria-label="Delete project"
                      onClick={(e) => {
                        e.stopPropagation()
                        onDelete(project)
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </IconButton>
                  ) : null}
                </div>
              ) : null}
              <CompletionRing value={project.completionPercentage} />
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-xs text-ink-600 dark:text-white/60">
              <div>Progress</div>
              <div>{Math.round(project.completionPercentage)}%</div>
            </div>
            <ProgressBar value={project.completionPercentage} />
          </div>
        </div>
      </Glass>
    </motion.div>
  )
}
