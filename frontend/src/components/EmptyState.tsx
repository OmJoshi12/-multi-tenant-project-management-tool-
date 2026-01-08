import type { ReactNode } from 'react'

import { motion } from 'framer-motion'

import { Button } from './Button'
import { Glass } from './Glass'

type Props = {
  title: string
  description: string
  actionLabel: string
  onAction: () => void
  icon?: ReactNode
}

export function EmptyState({ title, description, actionLabel, onAction, icon }: Props) {
  return (
    <Glass className="overflow-hidden p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <motion.div
            className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-violet-500/15 via-indigo-500/10 to-cyan-500/15 ring-1 ring-black/5"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className="text-ink-900">{icon}</div>
          </motion.div>
          <div>
            <div className="text-sm font-semibold text-ink-900">{title}</div>
            <div className="mt-1 max-w-md text-sm text-ink-600">{description}</div>
          </div>
        </div>
        <div className="shrink-0">
          <Button onClick={onAction}>{actionLabel}</Button>
        </div>
      </div>
    </Glass>
  )
}
