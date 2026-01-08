import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import clsx from 'clsx'
import { motion } from 'framer-motion'
import { Check, ChevronsUpDown, Building2 } from 'lucide-react'

import { getOrgSlug, setOrgSlug } from '../lib/org'
import { springSoft } from '../lib/motion'

const ORGS = ['acme', 'globex', 'org-a', 'org-b'] as const

export function OrgSwitcher() {
  const active = getOrgSlug()

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          className={clsx(
            'group inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-sm font-medium',
            'bg-white/70 backdrop-blur-xl ring-1 ring-black/10 shadow-[0_14px_45px_rgba(15,23,42,0.10)]',
            'hover:bg-white/80 active:scale-[0.99] transition',
            'focus:outline-none focus:ring-2 focus:ring-indigo-500/25',
            'dark:bg-slate-700/60 dark:ring-white/20 dark:shadow-[0_14px_45px_rgba(0,0,0,0.5)] dark:hover:bg-slate-700/80',
          )}
        >
          <span className="grid h-8 w-8 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500/15 via-violet-500/10 to-cyan-500/15 ring-1 ring-black/5 dark:ring-white/10">
            <Building2 className="h-4 w-4 text-ink-700 dark:text-white/80" />
          </span>
          <span className="flex flex-col items-start leading-tight">
            <span className="text-[11px] text-ink-600 dark:text-white/60">Workspace</span>
            <span className="text-sm text-ink-900 dark:text-white">{active}</span>
          </span>
          <ChevronsUpDown className="h-4 w-4 text-ink-600 dark:text-white/60" />
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          asChild
          sideOffset={10}
          align="end"
          className="z-[60]"
        >
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 6, scale: 0.98, filter: 'blur(10px)' }}
            transition={springSoft}
            className={clsx(
              'w-72 overflow-hidden rounded-3xl p-2 ring-1 ring-black/10',
              'bg-white/80 backdrop-blur-2xl shadow-[0_28px_90px_rgba(15,23,42,0.20)]',
              'dark:bg-slate-800/95 dark:ring-white/20 dark:shadow-[0_28px_90px_rgba(0,0,0,0.7)]',
            )}
          >
            <div className="px-2 pb-2 pt-1">
              <div className="text-xs font-semibold text-ink-900 dark:text-white">Switch organization</div>
              <div className="mt-0.5 text-xs text-ink-600 dark:text-white/60">
                Tenant header will be updated instantly.
              </div>
            </div>

            <div className="space-y-1">
              {ORGS.map((slug) => (
                <DropdownMenu.Item
                  key={slug}
                  onSelect={() => {
                    setOrgSlug(slug)
                    window.location.reload()
                  }}
                  className={clsx(
                    'flex cursor-pointer select-none items-center justify-between rounded-2xl px-3 py-2 text-sm',
                    'text-ink-900 outline-none',
                    'hover:bg-black/[0.04] focus:bg-black/[0.04]',
                    'dark:text-white dark:hover:bg-white/10 dark:focus:bg-white/10',
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 shadow-[0_0_18px_rgba(99,102,241,0.35)]" />
                    <span className="font-medium">{slug}</span>
                  </div>
                  {slug === active ? <Check className="h-4 w-4 text-indigo-600 dark:text-indigo-300" /> : null}
                </DropdownMenu.Item>
              ))}
            </div>
          </motion.div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
