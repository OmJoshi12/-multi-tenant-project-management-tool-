import { forwardRef, type HTMLAttributes } from 'react'

import clsx from 'clsx'

type Props = HTMLAttributes<HTMLDivElement> & {
  tone?: 'card' | 'panel' | 'subtle'
}

export const Glass = forwardRef<HTMLDivElement, Props>(function Glass(
  { className, tone = 'card', ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      className={clsx(
        'relative rounded-3xl ring-1 backdrop-blur-xl transition-all duration-200',
        tone === 'card' &&
          'bg-white/60 shadow-[0_18px_60px_rgba(15,23,42,0.10)] ring-black/5 dark:bg-slate-800/40 dark:shadow-[0_20px_80px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.05)] dark:ring-white/10 dark:backdrop-blur-2xl',
        tone === 'panel' &&
          'bg-white/50 shadow-[0_18px_70px_rgba(15,23,42,0.14)] ring-black/10 dark:bg-slate-800/50 dark:shadow-[0_20px_90px_rgba(0,0,0,0.6),0_0_0_1px_rgba(255,255,255,0.08)] dark:ring-white/15 dark:backdrop-blur-2xl',
        tone === 'subtle' &&
          'bg-white/40 shadow-[0_12px_40px_rgba(15,23,42,0.08)] dark:bg-slate-800/30 dark:shadow-[0_12px_50px_rgba(0,0,0,0.4),0_0_0_1px_rgba(255,255,255,0.03)] dark:ring-white/5 dark:backdrop-blur-2xl',
        className,
      )}
      {...props}
    />
  )
})
