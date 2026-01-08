import clsx from 'clsx'
import { motion, type HTMLMotionProps } from 'framer-motion'

type Variant = 'primary' | 'secondary' | 'ghost'

type Props = Omit<HTMLMotionProps<'button'>, 'ref'> & {
  variant?: Variant
}

export function Button({ className, variant = 'primary', ...props }: Props) {
  return (
    <motion.button
      whileHover={props.disabled ? undefined : { y: -1 }}
      whileTap={props.disabled ? undefined : { scale: 0.98 }}
      className={clsx(
        'relative inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2 text-sm font-semibold transition',
        'focus:outline-none focus:ring-2 focus:ring-indigo-500/25',
        'disabled:cursor-not-allowed disabled:opacity-60',
        variant === 'primary' &&
          clsx(
            'text-white shadow-[0_18px_70px_rgba(99,102,241,0.20)]',
            'bg-[length:200%_200%] bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 animate-gradientShift',
            'hover:brightness-[1.02] active:brightness-[0.98]',
          ),
        variant === 'secondary' &&
          clsx(
            'bg-white/70 text-ink-900 ring-1 ring-black/10 backdrop-blur-xl',
            'shadow-[0_14px_45px_rgba(15,23,42,0.10)] hover:bg-white/80 dark:hover:bg-slate-700/70',
            'dark:bg-slate-700/60 dark:text-white dark:ring-white/20 dark:shadow-[0_14px_45px_rgba(0,0,0,0.5)]',
          ),
        variant === 'ghost' &&
          'bg-transparent text-ink-700 hover:bg-black/[0.04] dark:text-white/80 dark:hover:bg-white/10',
        className,
      )}
      {...props}
    />
  )
}
