import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import clsx from 'clsx'
import { motion } from 'framer-motion'
import { Check, ChevronDown } from 'lucide-react'

import { springSoft } from '../lib/motion'
import type { TaskStatus } from '../lib/types'

const OPTIONS: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE']

type Props = {
  value: TaskStatus
  onChange: (next: TaskStatus) => void
  disabled?: boolean
}

export function TaskStatusMenu({ value, onChange, disabled }: Props) {
  const tone =
    value === 'DONE'
      ? 'bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-200'
      : value === 'IN_PROGRESS'
        ? 'bg-blue-500/10 text-blue-700 ring-blue-500/20 dark:text-blue-200'
        : 'bg-amber-500/10 text-amber-800 ring-amber-500/20 dark:text-amber-200'

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild disabled={disabled}>
        <button
          className={clsx(
            'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset backdrop-blur-xl transition',
            'hover:brightness-[1.03] active:scale-[0.99]',
            'focus:outline-none focus:ring-2 focus:ring-indigo-500/25',
            disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
            tone,
          )}
        >
          {value
            .split('_')
            .map((s) => s.slice(0, 1) + s.slice(1).toLowerCase())
            .join(' ')}
          <ChevronDown className="h-3.5 w-3.5 opacity-70" />
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content asChild sideOffset={8} align="end" className="z-[80]">
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 6, scale: 0.98, filter: 'blur(10px)' }}
            transition={springSoft}
            className={clsx(
              'w-44 overflow-hidden rounded-3xl p-2 ring-1 ring-black/10',
              'bg-white/70 backdrop-blur-2xl shadow-[0_28px_90px_rgba(15,23,42,0.20)]',
              'dark:bg-slate-900/60 dark:ring-white/10',
            )}
          >
            {OPTIONS.map((s) => (
              <DropdownMenu.Item
                key={s}
                onSelect={() => onChange(s)}
                className={clsx(
                  'flex cursor-pointer select-none items-center justify-between rounded-2xl px-3 py-2 text-sm outline-none',
                  'text-ink-900 hover:bg-black/[0.04] focus:bg-black/[0.04]',
                  'dark:text-white dark:hover:bg-white/10 dark:focus:bg-white/10',
                )}
              >
                <span className="font-medium">
                  {s
                    .split('_')
                    .map((x) => x.slice(0, 1) + x.slice(1).toLowerCase())
                    .join(' ')}
                </span>
                {s === value ? <Check className="h-4 w-4 text-indigo-600 dark:text-indigo-300" /> : null}
              </DropdownMenu.Item>
            ))}
          </motion.div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
