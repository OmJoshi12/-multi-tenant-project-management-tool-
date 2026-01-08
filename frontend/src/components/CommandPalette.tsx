import type { ReactNode } from 'react'

import * as Dialog from '@radix-ui/react-dialog'
import clsx from 'clsx'
import { AnimatePresence, motion } from 'framer-motion'
import { Command, FolderKanban, MoonStar, Plus, Search, Sun } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { useQuery } from '@apollo/client'

import { GET_PROJECTS } from '../lib/graphql'
import { springSoft } from '../lib/motion'
import { getTheme, setTheme } from '../lib/theme'
import type { Project } from '../lib/types'
import { Glass } from './Glass'
import { Input } from './Input'

type ProjectsData = {
  projects: Project[]
}

type Item = {
  id: string
  label: string
  hint?: string
  icon?: ReactNode
  keywords?: string
  onSelect: () => void
}

type Props = {
  trigger?: ReactNode
}

function isTypingTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null
  if (!el) return false
  if (el.isContentEditable) return true
  const tag = el.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
}

export function CommandPalette({ trigger }: Props) {
  const navigate = useNavigate()
  const { data } = useQuery<ProjectsData>(GET_PROJECTS, { fetchPolicy: 'cache-first' })

  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const isK = e.key.toLowerCase() === 'k'
      const isCmdK = isK && (e.metaKey || e.ctrlKey)
      const isSlash = e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey

      if ((isCmdK || isSlash) && !isTypingTarget(e.target)) {
        e.preventDefault()
        setOpen(true)
        return
      }

      if (e.key === 'Escape') {
        setOpen(false)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    const onOpen = () => setOpen(true)
    window.addEventListener('pms:command', onOpen)
    return () => window.removeEventListener('pms:command', onOpen)
  }, [])

  useEffect(() => {
    if (!open) {
      setQuery('')
      setActiveIndex(0)
    }
  }, [open])

  const items: Item[] = useMemo(() => {
    const base: Item[] = [
      {
        id: 'dashboard',
        label: 'Go to Dashboard',
        hint: 'Navigate',
        icon: <FolderKanban className="h-4 w-4" />,
        keywords: 'home projects dashboard',
        onSelect: () => navigate('/'),
      },
      {
        id: 'create-project',
        label: 'Create project',
        hint: 'Quick action',
        icon: <Plus className="h-4 w-4" />,
        keywords: 'new project create',
        onSelect: () => navigate('/?create=1'),
      },
      {
        id: 'toggle-theme',
        label: getTheme() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode',
        hint: 'Appearance',
        icon: getTheme() === 'dark' ? <Sun className="h-4 w-4" /> : <MoonStar className="h-4 w-4" />,
        keywords: 'theme dark light',
        onSelect: () => {
          const next = getTheme() === 'dark' ? 'light' : 'dark'
          setTheme(next)
        },
      },
    ]

    const projectItems: Item[] = (data?.projects ?? []).slice(0, 12).map((p) => ({
      id: `project:${p.id}`,
      label: p.name,
      hint: 'Project',
      icon: <Command className="h-4 w-4" />,
      keywords: `project ${p.name} ${p.description ?? ''}`,
      onSelect: () => navigate(`/projects/${encodeURIComponent(p.id)}`),
    }))

    return [...base, ...projectItems]
  }, [data?.projects, navigate])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter((it) => {
      const hay = `${it.label} ${it.hint ?? ''} ${it.keywords ?? ''}`.toLowerCase()
      return hay.includes(q)
    })
  }, [items, query])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  const active = filtered[activeIndex]

  return (
    <Dialog.Root open={open} onOpenChange={(v: boolean) => setOpen(v)}>
      {trigger ? <Dialog.Trigger asChild>{trigger}</Dialog.Trigger> : null}

      <AnimatePresence>
        {open ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm dark:bg-black/55"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              />
            </Dialog.Overlay>

            <Dialog.Content asChild>
              <motion.div
                className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-24"
                initial={{ opacity: 0, y: 10, scale: 0.985, filter: 'blur(12px)' }}
                animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: 8, scale: 0.985, filter: 'blur(12px)' }}
                transition={springSoft}
              >
                <Glass tone="panel" className="w-full max-w-2xl overflow-hidden p-0">
                  <div className="absolute inset-0 opacity-30 bg-gradient-to-br from-indigo-500/25 via-violet-500/10 to-cyan-500/20" />
                  <div className="relative">
                    <div className="flex items-center gap-3 border-b border-black/5 px-4 py-3 dark:border-white/10">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/55 ring-1 ring-black/10 backdrop-blur-xl dark:bg-white/10 dark:ring-white/10">
                        <Search className="h-4 w-4 text-ink-700 dark:text-white/80" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <Input
                          autoFocus
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                          placeholder="Search projects & actions…"
                          className={clsx('h-10 border-0 ring-0 focus:ring-0', 'bg-transparent px-0')}
                          onKeyDown={(e) => {
                            if (e.key === 'ArrowDown') {
                              e.preventDefault()
                              setActiveIndex((i) => Math.min(i + 1, filtered.length - 1))
                            }
                            if (e.key === 'ArrowUp') {
                              e.preventDefault()
                              setActiveIndex((i) => Math.max(i - 1, 0))
                            }
                            if (e.key === 'Enter') {
                              e.preventDefault()
                              const it = filtered[activeIndex]
                              if (!it) return
                              setOpen(false)
                              it.onSelect()
                            }
                            if (e.key === 'Escape') {
                              e.preventDefault()
                              setOpen(false)
                            }
                          }}
                        />
                      </div>
                      <div className="hidden items-center gap-2 text-[11px] font-semibold text-ink-600 dark:text-white/60 sm:flex">
                        <span className="rounded-xl bg-black/[0.04] px-2 py-1 ring-1 ring-black/5 dark:bg-white/10 dark:ring-white/10">
                          ⌘K
                        </span>
                      </div>
                    </div>

                    <div className="max-h-[min(420px,60vh)] overflow-auto p-2">
                      {filtered.length === 0 ? (
                        <div className="px-3 py-8 text-center text-sm text-ink-600 dark:text-white/60">
                          No results
                        </div>
                      ) : (
                        <div className="space-y-1">
                          {filtered.map((it, idx) => {
                            const selected = idx === activeIndex
                            return (
                              <button
                                key={it.id}
                                type="button"
                                className={clsx(
                                  'group flex w-full items-center justify-between gap-3 rounded-2xl px-3 py-2 text-left transition',
                                  selected
                                    ? 'bg-black/[0.05] ring-1 ring-black/5 dark:bg-white/10 dark:ring-white/10'
                                    : 'hover:bg-black/[0.04] dark:hover:bg-white/10',
                                )}
                                onMouseEnter={() => setActiveIndex(idx)}
                                onClick={() => {
                                  setOpen(false)
                                  it.onSelect()
                                }}
                              >
                                <div className="flex min-w-0 items-center gap-3">
                                  <div
                                    className={clsx(
                                      'flex h-9 w-9 items-center justify-center rounded-2xl ring-1 ring-black/10',
                                      'bg-white/55 backdrop-blur-xl dark:bg-white/10 dark:ring-white/10',
                                    )}
                                  >
                                    <div className="text-ink-700 dark:text-white/80">{it.icon}</div>
                                  </div>
                                  <div className="min-w-0">
                                    <div className="truncate text-sm font-semibold text-ink-900 dark:text-white">
                                      {it.label}
                                    </div>
                                    {it.hint ? (
                                      <div className="mt-0.5 truncate text-xs text-ink-600 dark:text-white/60">
                                        {it.hint}
                                      </div>
                                    ) : null}
                                  </div>
                                </div>
                                <div className="text-[11px] font-semibold text-ink-600/80 dark:text-white/50">
                                  {selected && active?.id === it.id ? '↵' : null}
                                </div>
                              </button>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </Glass>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  )
}
