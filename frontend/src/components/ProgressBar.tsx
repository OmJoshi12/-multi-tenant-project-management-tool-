import clsx from 'clsx'
import { motion } from 'framer-motion'

import { usePrefersReducedMotion } from '../lib/motion'

type Props = {
  value: number
}

export function ProgressBar({ value }: Props) {
  const reduced = usePrefersReducedMotion()
  const v = Math.max(0, Math.min(100, value))
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/5 dark:bg-white/10 dark:ring-1 dark:ring-white/5">
      <motion.div
        className={clsx(
          'h-full rounded-full bg-[length:200%_200%] bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500',
          'shadow-[0_0_24px_rgba(99,102,241,0.22)] dark:shadow-[0_0_30px_rgba(99,102,241,0.35)]',
        )}
        initial={reduced ? false : { width: 0 }}
        animate={{ width: `${v}%` }}
        transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 28 }}
      />
    </div>
  )
}
