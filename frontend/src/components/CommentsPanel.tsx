import type { ReactNode } from 'react'

import clsx from 'clsx'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Pencil, Send, Trash2, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'

import type { TaskComment } from '../lib/types'
import { Glass } from './Glass'
import { IconButton } from './IconButton'
import { Input } from './Input'

type Props = {
  open: boolean
  taskId: string
  title?: ReactNode
  comments: TaskComment[]
  loading: boolean
  errorMessage?: string | null
  onEditComment?: (commentId: string, content: string) => void | Promise<void>
  onDeleteComment?: (commentId: string) => void | Promise<void>
  authorEmail: string
  onAuthorEmailChange: (v: string) => void
  comment: string
  onCommentChange: (v: string) => void
  posting: boolean
  onClose: () => void
  onSubmit: () => void
}

export function CommentsPanel({
  open,
  taskId,
  title,
  comments,
  loading,
  errorMessage,
  onEditComment,
  onDeleteComment,
  authorEmail,
  onAuthorEmailChange,
  comment,
  onCommentChange,
  posting,
  onClose,
  onSubmit,
}: Props) {
  const listRef = useRef<HTMLDivElement | null>(null)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingValue, setEditingValue] = useState('')
  const [saving, setSaving] = useState(false)

  const sorted = useMemo(() => {
    return [...comments].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
  }, [comments])

  useEffect(() => {
    if (!open) return
    const el = listRef.current
    if (!el) return
    el.scrollTop = el.scrollHeight
  }, [open, sorted.length])

  return (
    <AnimatePresence>
      {open ? (
        <motion.aside
          className="fixed right-0 top-0 z-[70] h-full w-[min(460px,100vw)]"
          initial={{ x: 24, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 24, opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <Glass
            tone="panel"
            className="relative flex h-full flex-col overflow-hidden rounded-none border-l border-black/5 dark:border-white/10"
          >
            <div className="absolute inset-0 opacity-25 bg-gradient-to-b from-indigo-500/20 via-violet-500/10 to-cyan-500/20" />
            <div className="relative flex h-full flex-col">
              <div className="flex items-center justify-between gap-3 border-b border-black/5 px-5 py-4 dark:border-white/10">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-ink-900 dark:text-white">
                    {title ?? 'Task comments'}
                  </div>
                  <div className="mt-0.5 truncate text-xs text-ink-600 dark:text-white/60">{taskId}</div>
                </div>
                <IconButton tone="ghost" onClick={onClose} aria-label="Close">
                  <X className="h-4 w-4" />
                </IconButton>
              </div>

              <div ref={listRef} className="relative flex-1 space-y-3 overflow-auto px-5 py-5">
                {loading ? (
                  <div className="text-sm text-ink-600 dark:text-white/60">Loading…</div>
                ) : null}
                {errorMessage ? (
                  <div className="rounded-2xl bg-rose-500/10 px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-500/20 dark:text-rose-200">
                    {errorMessage}
                  </div>
                ) : null}

                {sorted.map((c) => (
                  <motion.div
                    key={c.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={clsx(
                      'rounded-3xl bg-white/55 p-3 ring-1 ring-black/5 backdrop-blur-xl',
                      'shadow-[0_16px_50px_rgba(15,23,42,0.10)]',
                      'dark:bg-white/10 dark:ring-white/10',
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-ink-900 dark:text-white">{c.authorEmail}</div>
                      </div>

                      {onEditComment || onDeleteComment ? (
                        <div className="flex items-center gap-1 opacity-0 transition-opacity hover:opacity-100 group-hover:opacity-100">
                          {onEditComment ? (
                            <button
                              type="button"
                              className={clsx(
                                'rounded-2xl p-2 text-ink-700 transition hover:bg-black/[0.04] active:scale-[0.98]',
                                'focus:outline-none focus:ring-2 focus:ring-indigo-500/25',
                                'dark:text-white/70 dark:hover:bg-white/10',
                              )}
                              onClick={() => {
                                setEditingId(c.id)
                                setEditingValue(c.content)
                              }}
                              aria-label="Edit comment"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                          ) : null}
                          {onDeleteComment ? (
                            <button
                              type="button"
                              className={clsx(
                                'rounded-2xl p-2 text-ink-700 transition hover:bg-black/[0.04] active:scale-[0.98]',
                                'focus:outline-none focus:ring-2 focus:ring-indigo-500/25',
                                'dark:text-white/70 dark:hover:bg-white/10',
                              )}
                              onClick={async () => {
                                if (saving) return
                                const ok = window.confirm('Delete this comment?')
                                if (!ok) return
                                try {
                                  setSaving(true)
                                  await onDeleteComment(c.id)
                                } finally {
                                  setSaving(false)
                                }
                              }}
                              aria-label="Delete comment"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          ) : null}
                        </div>
                      ) : null}
                    </div>

                    {editingId === c.id ? (
                      <div className="mt-2 space-y-2">
                        <Input
                          value={editingValue}
                          onChange={(e) => setEditingValue(e.target.value)}
                          placeholder="Edit comment…"
                        />
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            className={clsx(
                              'rounded-2xl px-3 py-2 text-xs font-semibold text-ink-700 transition',
                              'hover:bg-black/[0.04] active:scale-[0.98]',
                              'focus:outline-none focus:ring-2 focus:ring-indigo-500/25',
                              'dark:text-white/70 dark:hover:bg-white/10',
                            )}
                            onClick={() => {
                              setEditingId(null)
                              setEditingValue('')
                            }}
                            disabled={saving}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            className={clsx(
                              'inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-xs font-semibold text-white',
                              'bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500',
                              'disabled:cursor-not-allowed disabled:opacity-60',
                              'focus:outline-none focus:ring-2 focus:ring-indigo-500/25',
                            )}
                            onClick={async () => {
                              if (!onEditComment) return
                              if (!editingValue.trim()) return
                              try {
                                setSaving(true)
                                await onEditComment(c.id, editingValue.trim())
                                setEditingId(null)
                                setEditingValue('')
                              } finally {
                                setSaving(false)
                              }
                            }}
                            disabled={saving || !editingValue.trim()}
                          >
                            <Check className="h-4 w-4" />
                            Save
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-1 text-sm text-ink-900 dark:text-white/90">{c.content}</div>
                    )}
                    <div className="mt-2 text-[11px] text-ink-600 dark:text-white/60">
                      {new Date(c.createdAt).toLocaleString()}
                    </div>
                  </motion.div>
                ))}

                {posting ? (
                  <div className="flex items-center gap-2 text-xs text-ink-600 dark:text-white/60">
                    <div className="flex gap-1">
                      {[0, 1, 2].map((i) => (
                        <motion.div
                          key={i}
                          className="h-1.5 w-1.5 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-400"
                          animate={{ opacity: [0.25, 1, 0.25], y: [0, -2, 0] }}
                          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.12 }}
                        />
                      ))}
                    </div>
                    Posting…
                  </div>
                ) : null}
              </div>

              <div className="relative border-t border-black/5 p-4 dark:border-white/10">
                <form
                  className="space-y-2"
                  onSubmit={(e) => {
                    e.preventDefault()
                    onSubmit()
                  }}
                >
                  <Input
                    value={authorEmail}
                    onChange={(e) => onAuthorEmailChange(e.target.value)}
                    placeholder="Your email"
                  />
                  <div className="flex items-center gap-2">
                    <Input
                      value={comment}
                      onChange={(e) => onCommentChange(e.target.value)}
                      placeholder="Write a comment…"
                    />
                    <button
                      className={clsx(
                        'inline-flex h-10 w-10 items-center justify-center rounded-2xl text-white',
                        'bg-[length:200%_200%] bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 animate-gradientShift',
                        'shadow-[0_18px_70px_rgba(99,102,241,0.20)]',
                        'disabled:cursor-not-allowed disabled:opacity-60',
                        'focus:outline-none focus:ring-2 focus:ring-indigo-500/25',
                      )}
                      type="submit"
                      disabled={!comment.trim() || posting}
                      aria-label="Send"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </Glass>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  )
}
