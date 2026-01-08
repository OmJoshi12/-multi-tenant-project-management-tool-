import clsx from 'clsx'
import { motion, useReducedMotion } from 'framer-motion'
import {
  FolderKanban,
  LayoutDashboard,
  Pin,
  PinOff,
  Plus,
  Search,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { useQuery } from '@apollo/client'

import { GET_PROJECTS } from '../lib/graphql'
import { getOrgSlug } from '../lib/org'
import { getStoredValue, setStoredValue } from '../lib/storage'
import type { Project } from '../lib/types'

type Item = {
  label: string
  to: string
  icon: ReactNode
}

type ProjectsData = {
  projects: Project[]
}

const PIN_KEY = 'pms:navPinned'

export function NavRail() {
  const location = useLocation()
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()

  const orgSlug = getOrgSlug()
  const { data } = useQuery<ProjectsData>(GET_PROJECTS, { fetchPolicy: 'cache-first' })

  const [expanded, setExpanded] = useState(false)
  const [pinned, setPinned] = useState<boolean>(() => getStoredValue(PIN_KEY) === '1')

  const items: Item[] = useMemo(
    () => [
      { label: 'Dashboard', to: '/', icon: <LayoutDashboard className="h-5 w-5" /> },
      { label: 'Projects', to: '/', icon: <FolderKanban className="h-5 w-5" /> },
    ],
    [],
  )

  const currentPath = location.pathname
  const open = expanded || pinned
  const width = open ? 256 : 72

  const recent = (data?.projects ?? []).slice(0, 4)

  return (
    <motion.aside
      initial={false}
      animate={{ width }}
      transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 38 }}
      onMouseEnter={() => (pinned ? null : setExpanded(true))}
      onMouseLeave={() => (pinned ? null : setExpanded(false))}
      className={clsx(
        'group sticky top-0 z-40 hidden h-screen shrink-0 overflow-hidden border-r md:block',
        'border-black/5 bg-white/55 backdrop-blur-2xl',
        'shadow-[0_1px_0_rgba(255,255,255,0.4),0_20px_80px_rgba(15,23,42,0.08)]',
        'dark:border-white/10 dark:bg-slate-900/55 dark:shadow-[0_20px_90px_rgba(0,0,0,0.55)]',
      )}
    >
      <div className="flex h-full flex-col p-3">
        <div className="flex items-center justify-between gap-2">
          <div className={clsx('flex items-center gap-3 rounded-2xl px-2 py-2', !open && 'justify-center px-0')}>
            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full ring-1 ring-black/10 dark:ring-white/10">
              <div className="absolute inset-0 bg-gradient-to-br from-sky-400 via-indigo-500 to-violet-500" />
              <div className="absolute inset-0 opacity-45 blur-xl bg-gradient-to-br from-sky-400 via-indigo-500 to-violet-500" />
            </div>
            <motion.div
              initial={false}
              animate={{ opacity: open ? 1 : 0, x: open ? 0 : -6 }}
              transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 460, damping: 34 }}
              className="min-w-0"
            >
              <div className="truncate text-sm font-semibold text-ink-900 dark:text-white">ProjectFlow</div>
              <div className="truncate text-[11px] font-medium text-ink-600 dark:text-white/55">
                {orgSlug}
              </div>
            </motion.div>
          </div>

          <motion.button
            type="button"
            initial={false}
            animate={{ opacity: open ? 1 : 0, width: open ? 'auto' : 0 }}
            transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 460, damping: 34 }}
            onClick={() => {
              const next = !pinned
              setPinned(next)
              setStoredValue(PIN_KEY, next ? '1' : '0')
              if (!next) setExpanded(false)
            }}
            className={clsx(
              'overflow-hidden rounded-2xl p-2 text-ink-600 transition',
              'hover:bg-black/[0.05] active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-indigo-500/25',
              'dark:text-white/70 dark:hover:bg-white/10',
            )}
            aria-label={pinned ? 'Unpin sidebar' : 'Pin sidebar'}
          >
            {pinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
          </motion.button>
        </div>

        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            className={clsx(
              'inline-flex items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-sm font-semibold transition',
              'bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 text-white',
              'shadow-[0_16px_55px_rgba(99,102,241,0.22)] hover:brightness-[1.02] active:brightness-[0.98]',
              !open && 'col-span-1 px-0',
            )}
            onClick={() => navigate('/?create=1')}
            aria-label="New project"
            title={!open ? 'New project' : undefined}
          >
            <Plus className="h-4 w-4" />
            {open ? 'New' : null}
          </button>
          <button
            type="button"
            className={clsx(
              'inline-flex items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-sm font-semibold transition',
              'bg-white/55 text-ink-900 ring-1 ring-black/10 backdrop-blur-xl',
              'shadow-[0_14px_45px_rgba(15,23,42,0.08)] hover:bg-white/65 active:scale-[0.98]',
              'focus:outline-none focus:ring-2 focus:ring-indigo-500/25',
              'dark:bg-white/10 dark:text-white dark:ring-white/10 dark:hover:bg-white/15',
              !open && 'px-0',
            )}
            onClick={() => window.dispatchEvent(new Event('pms:command'))}
            aria-label="Search"
            title={!open ? 'Search' : undefined}
          >
            <Search className="h-4 w-4" />
            {open ? (
              <>
                Search
                <span className="ml-1 hidden rounded-xl bg-black/[0.04] px-2 py-1 text-[10px] font-semibold text-ink-600 ring-1 ring-black/5 dark:bg-white/10 dark:text-white/60 dark:ring-white/10 xl:inline">
                  ⌘K
                </span>
              </>
            ) : null}
          </button>
        </div>

        <div className="mt-4 space-y-1">
          {items.map((it) => {
            const active = it.to === '/' ? currentPath === '/' : currentPath.startsWith(it.to)
            return (
              <Link
                key={it.label}
                to={it.to}
                title={!open ? it.label : undefined}
                className={clsx(
                  'relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition',
                  'hover:bg-black/[0.04] dark:hover:bg-white/10',
                  !open && 'justify-center px-0',
                  active
                    ? 'bg-black/[0.05] text-ink-900 ring-1 ring-black/5 shadow-[0_10px_40px_rgba(99,102,241,0.10)] dark:bg-white/10 dark:text-white dark:ring-white/10 dark:shadow-[0_10px_50px_rgba(99,102,241,0.16)]'
                    : 'text-ink-700 dark:text-white/80',
                )}
              >
                {active ? (
                  <motion.div
                    layoutId="navrail-active"
                    className="absolute left-0 top-1/2 h-8 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-indigo-500 to-cyan-400 shadow-[0_0_18px_rgba(99,102,241,0.55)]"
                    transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 520, damping: 42 }}
                  />
                ) : null}
                <div
                  className={clsx(
                    'transition-colors',
                    active ? 'text-indigo-600 dark:text-indigo-400' : 'text-ink-600 dark:text-white/70',
                  )}
                >
                  {it.icon}
                </div>
                {open ? <div className="min-w-0 truncate">{it.label}</div> : null}
              </Link>
            )
          })}
        </div>

        <motion.div
          initial={false}
          animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
          transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 36 }}
          className="overflow-hidden"
        >
          <div className="mt-5">
            <div className="px-2 text-[11px] font-semibold uppercase tracking-wide text-ink-600/70 dark:text-white/50">
              Recent
            </div>
            <div className="mt-2 space-y-1">
              {recent.length === 0 ? (
                <div className="px-2 py-2 text-sm text-ink-600 dark:text-white/60">No projects yet</div>
              ) : (
                recent.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={clsx(
                      'flex w-full items-center justify-between gap-3 rounded-2xl px-3 py-2 text-left transition',
                      'hover:bg-black/[0.04] active:scale-[0.99] dark:hover:bg-white/10',
                    )}
                    onClick={() => navigate(`/projects/${encodeURIComponent(p.id)}`)}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-ink-900 dark:text-white">
                        {p.name}
                      </div>
                      <div className="mt-0.5 truncate text-xs text-ink-600 dark:text-white/60">
                        {p.description || '—'}
                      </div>
                    </div>
                    <div className="shrink-0 rounded-xl bg-black/[0.04] px-2 py-1 text-[11px] font-semibold text-ink-600 ring-1 ring-black/5 dark:bg-white/10 dark:text-white/60 dark:ring-white/10">
                      {Math.round(p.completionPercentage)}%
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </motion.div>

        <div className="mt-auto pt-3">
          <div
            className={clsx(
              'rounded-2xl p-3 ring-1 ring-black/5',
              'bg-gradient-to-br from-indigo-500/10 via-violet-500/10 to-cyan-500/10',
              'dark:ring-white/10 dark:from-indigo-500/15 dark:via-violet-500/15 dark:to-cyan-500/15',
            )}
          >
            <motion.div
              initial={false}
              animate={{ opacity: open ? 1 : 0, y: open ? 0 : 6 }}
              transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
              className="text-xs font-semibold text-ink-900 dark:text-white"
            >
              Tip
            </motion.div>
            <motion.div
              initial={false}
              animate={{ opacity: open ? 1 : 0, y: open ? 0 : 6 }}
              transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34, delay: 0.02 }}
              className="mt-1 text-[11px] text-ink-600 dark:text-white/60"
            >
              Press / or ⌘K to search
            </motion.div>
          </div>
        </div>
      </div>
    </motion.aside>
  )
}
