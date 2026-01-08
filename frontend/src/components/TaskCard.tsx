import type { ReactNode } from 'react'

import clsx from 'clsx'
import { AnimatePresence, motion } from 'framer-motion'
import { MessageSquareText, Pencil, Trash2, User2 } from 'lucide-react'

import type { Task, TaskStatus } from '../lib/types'
import { Glass } from './Glass'
import { TaskStatusMenu } from './TaskStatusMenu'

type Props = {
  task: Task
  dragHandle?: ReactNode
  onOpenComments: () => void
  onEdit: () => void
  onChangeStatus: (next: TaskStatus) => void
  onDelete?: () => void
}

export function TaskCard({ task, dragHandle, onOpenComments, onEdit, onChangeStatus, onDelete }: Props) {
  const glow =
    task.status === 'DONE'
      ? 'shadow-[0_0_40px_rgba(16,185,129,0.12)] ring-emerald-500/15'
      : task.status === 'IN_PROGRESS'
        ? 'shadow-[0_0_40px_rgba(59,130,246,0.12)] ring-blue-500/15'
        : 'shadow-[0_0_40px_rgba(245,158,11,0.10)] ring-amber-500/15'

  const due = task.dueDate ? new Date(task.dueDate) : null

  return (
    <motion.div layout>
      <Glass
        tone="card"
        className={clsx(
          'group relative overflow-hidden p-4 ring-1 transition',
          'hover:-translate-y-[1px] hover:shadow-bloom',
          'dark:shadow-none',
          glow,
        )}
      >
        <div className="absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100">
          <div className="absolute -inset-24 bg-gradient-to-br from-indigo-500/12 via-violet-500/8 to-cyan-500/12 blur-2xl" />
        </div>

        <div className="relative space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {dragHandle ? <div className="shrink-0">{dragHandle}</div> : null}
                <div className="truncate text-sm font-semibold text-ink-900 dark:text-white">
                  {task.title}
                </div>
              </div>
              {task.description ? (
                <div className="mt-1 line-clamp-2 text-xs text-ink-600 dark:text-white/60">
                  {task.description}
                </div>
              ) : null}
            </div>

            <div className="flex shrink-0 flex-col items-end gap-2">
              <TaskStatusMenu value={task.status} onChange={onChangeStatus} />
              <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <button
                  className={clsx(
                    'rounded-2xl p-2 text-ink-700 transition hover:bg-black/[0.04] active:scale-[0.98]',
                    'focus:outline-none focus:ring-2 focus:ring-indigo-500/25',
                    'dark:text-white/80 dark:hover:bg-white/10',
                  )}
                  onClick={onOpenComments}
                  aria-label="Comments"
                  type="button"
                >
                  <MessageSquareText className="h-4 w-4" />
                </button>
                <button
                  className={clsx(
                    'rounded-2xl p-2 text-ink-700 transition hover:bg-black/[0.04] active:scale-[0.98]',
                    'focus:outline-none focus:ring-2 focus:ring-indigo-500/25',
                    'dark:text-white/80 dark:hover:bg-white/10',
                  )}
                  onClick={onEdit}
                  aria-label="Edit"
                  type="button"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                {onDelete ? (
                  <button
                    className={clsx(
                      'rounded-2xl p-2 text-ink-700 transition hover:bg-black/[0.04] active:scale-[0.98]',
                      'focus:outline-none focus:ring-2 focus:ring-indigo-500/25',
                      'dark:text-white/80 dark:hover:bg-white/10',
                    )}
                    onClick={onDelete}
                    aria-label="Delete"
                    type="button"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[11px] text-ink-600 dark:text-white/60">
              <span className="inline-flex items-center gap-1 rounded-full bg-black/[0.04] px-2 py-1 dark:bg-white/10">
                <User2 className="h-3.5 w-3.5 opacity-70" />
                {task.assigneeEmail ? task.assigneeEmail : 'Unassigned'}
              </span>
              {due ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-black/[0.04] px-2 py-1 dark:bg-white/10">
                  Due {due.toLocaleDateString()}
                </span>
              ) : null}
            </div>

            <AnimatePresence initial={false}>
              {task.status === 'DONE' ? (
                <motion.div
                  className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-200"
                  initial={{ opacity: 0, y: -2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -2 }}
                >
                  Ready to ship
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </Glass>
    </motion.div>
  )
}
