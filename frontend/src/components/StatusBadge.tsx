import clsx from 'clsx'
import { motion } from 'framer-motion'

import type { ProjectStatus, TaskStatus } from '../lib/types'

type Props = {
  status: ProjectStatus | TaskStatus
}

export function StatusBadge({ status }: Props) {
  const styles =
    status === 'DONE' || status === 'COMPLETED'
      ? 'bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 shadow-[0_0_30px_rgba(16,185,129,0.22)] dark:text-emerald-200'
      : status === 'IN_PROGRESS' || status === 'ACTIVE'
        ? 'bg-blue-500/10 text-blue-700 ring-blue-500/20 shadow-[0_0_30px_rgba(59,130,246,0.22)] dark:text-blue-200'
        : status === 'ON_HOLD'
          ? 'bg-amber-500/10 text-amber-800 ring-amber-500/20 shadow-[0_0_30px_rgba(245,158,11,0.18)] dark:text-amber-200'
          : 'bg-white/55 text-ink-700 ring-black/10 dark:bg-white/10 dark:text-white/80 dark:ring-white/10'

  const label = status
    .split('_')
    .map((s) => s.slice(0, 1) + s.slice(1).toLowerCase())
    .join(' ')

  return (
    <motion.span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset backdrop-blur-xl',
        styles,
      )}
      animate={{ opacity: [0.85, 1, 0.85] }}
      transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
    >
      {label}
    </motion.span>
  )
}
