import type { TextareaHTMLAttributes } from 'react'

import clsx from 'clsx'

type Props = TextareaHTMLAttributes<HTMLTextAreaElement>

export function Textarea({ className, ...props }: Props) {
  return (
    <textarea
      className={clsx(
        'w-full resize-none rounded-2xl bg-white/70 px-3 py-2 text-sm text-ink-900 ring-1 ring-black/10 backdrop-blur-xl',
        'placeholder:text-ink-600/60',
        'dark:bg-slate-700/60 dark:text-white dark:ring-white/20 dark:placeholder:text-white/40',
        'focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:focus:ring-indigo-400/50',
        'transition-all',
        className,
      )}
      {...props}
    />
  )
}
