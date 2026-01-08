import clsx from 'clsx'
import { motion, type HTMLMotionProps } from 'framer-motion'

type Props = Omit<HTMLMotionProps<'button'>, 'ref'> & {
  tone?: 'default' | 'ghost'
}

export function IconButton({ className, tone = 'default', ...props }: Props) {
  return (
    <motion.button
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.98 }}
      className={clsx(
        'inline-flex items-center justify-center rounded-2xl p-2 transition',
        'focus:outline-none focus:ring-2 focus:ring-indigo-500/25',
        tone === 'default' &&
          'bg-white/70 ring-1 ring-black/10 backdrop-blur-xl shadow-[0_14px_45px_rgba(15,23,42,0.10)] hover:bg-white/80 dark:bg-slate-700/60 dark:ring-white/20 dark:shadow-[0_14px_45px_rgba(0,0,0,0.5)] dark:hover:bg-slate-700/80',
        tone === 'ghost' &&
          'bg-transparent text-ink-700 hover:bg-black/[0.04] dark:text-white/80 dark:hover:bg-white/10 dark:hover:bg-white/10',
        props.disabled && 'cursor-not-allowed opacity-60',
        className,
      )}
      {...props}
    />
  )
}
