import type { CSSProperties } from 'react'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import clsx from 'clsx'
import { GripVertical } from 'lucide-react'

import type { Task, TaskStatus } from '../lib/types'
import { TaskCard } from './TaskCard'

type Props = {
  task: Task
  onOpenComments: () => void
  onEdit: () => void
  onChangeStatus: (next: TaskStatus) => void
  onDelete?: () => void
}

export function SortableTaskCard({ task, onOpenComments, onEdit, onChangeStatus, onDelete }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: {
      status: task.status,
    },
  })

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={clsx(isDragging ? 'opacity-55' : 'opacity-100', 'touch-none')}
    >
      <TaskCard
        task={task}
        dragHandle={
          <button
            type="button"
            aria-label="Drag"
            className={clsx(
              'grid h-8 w-8 place-items-center rounded-2xl',
              'text-ink-600/70 hover:text-ink-900 hover:bg-black/[0.04]',
              'focus:outline-none focus:ring-2 focus:ring-indigo-500/25',
              'dark:text-white/40 dark:hover:text-white dark:hover:bg-white/10',
            )}
            {...attributes}
            {...listeners}
          >
            <GripVertical className="h-4 w-4" />
          </button>
        }
        onOpenComments={onOpenComments}
        onEdit={onEdit}
        onChangeStatus={onChangeStatus}
        onDelete={onDelete}
      />
    </div>
  )
}
