import type { ReactNode } from 'react'

import * as ToastPrimitive from '@radix-ui/react-toast'
import clsx from 'clsx'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Info, TriangleAlert, X } from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

type ToastKind = 'success' | 'error' | 'info'

type ToastItem = {
  id: string
  kind: ToastKind
  title: string
  description?: string
}

type ToastContextValue = {
  toast: (t: Omit<ToastItem, 'id'>) => void
}

type AppErrorEventDetail = {
  title: string
  description?: string
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function useToast(): ToastContextValue {
  const v = useContext(ToastContext)
  if (!v) throw new Error('useToast must be used within ToastProvider')
  return v
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])

  const toast = useCallback((t: Omit<ToastItem, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`
    setItems((prev) => [...prev, { id, ...t }])
  }, [])

  useEffect(() => {
    const handler = (e: Event) => {
      const evt = e as CustomEvent<AppErrorEventDetail>
      toast({
        kind: 'error',
        title: evt.detail?.title ?? 'Error',
        description: evt.detail?.description,
      })
    }

    window.addEventListener('pms:error', handler)
    return () => window.removeEventListener('pms:error', handler)
  }, [toast])

  const value = useMemo(() => ({ toast }), [toast])

  return (
    <ToastContext.Provider value={value}>
      <ToastPrimitive.Provider swipeDirection="right" duration={3800}>
        {children}
        <ToastViewport>
          <AnimatePresence initial={false}>
            {items.map((t) => (
              <ToastRow
                key={t.id}
                item={t}
                onDismiss={() => setItems((prev) => prev.filter((x) => x.id !== t.id))}
              />
            ))}
          </AnimatePresence>
        </ToastViewport>
      </ToastPrimitive.Provider>
    </ToastContext.Provider>
  )
}

function ToastViewport({ children }: { children: ReactNode }) {
  return (
    <ToastPrimitive.Viewport className="fixed bottom-4 right-4 z-[100] flex w-[min(420px,calc(100vw-32px))] flex-col gap-2 outline-none">
      {children}
    </ToastPrimitive.Viewport>
  )
}

function ToastRow({ item, onDismiss }: { item: ToastItem; onDismiss: () => void }) {
  const icon =
    item.kind === 'success' ? (
      <CheckCircle2 className="h-4 w-4" />
    ) : item.kind === 'error' ? (
      <TriangleAlert className="h-4 w-4" />
    ) : (
      <Info className="h-4 w-4" />
    )

  return (
    <ToastPrimitive.Root open onOpenChange={(v) => (v ? null : onDismiss())} asChild>
      <motion.div
        layout
        initial={{ opacity: 0, y: 10, scale: 0.98, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
        exit={{ opacity: 0, y: 8, scale: 0.98, filter: 'blur(10px)' }}
        transition={{ type: 'spring', stiffness: 540, damping: 44 }}
        className={clsx(
          'group relative overflow-hidden rounded-3xl px-4 py-3 ring-1 backdrop-blur-xl',
          'bg-white/55 shadow-[0_18px_70px_rgba(15,23,42,0.18)] ring-black/10',
        )}
      >
        <div
          className={clsx(
            'absolute inset-x-0 top-0 h-[2px]',
            item.kind === 'success' && 'bg-gradient-to-r from-emerald-400 via-emerald-500 to-cyan-400',
            item.kind === 'error' && 'bg-gradient-to-r from-rose-400 via-red-500 to-amber-300',
            item.kind === 'info' && 'bg-gradient-to-r from-indigo-400 via-violet-500 to-cyan-400',
          )}
        />
        <div className="flex items-start gap-3">
          <div
            className={clsx(
              'mt-0.5 grid h-9 w-9 place-items-center rounded-2xl ring-1',
              item.kind === 'success' &&
                'bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 shadow-[0_0_30px_rgba(16,185,129,0.20)]',
              item.kind === 'error' &&
                'bg-rose-500/10 text-rose-700 ring-rose-500/20 shadow-[0_0_30px_rgba(244,63,94,0.18)]',
              item.kind === 'info' &&
                'bg-indigo-500/10 text-indigo-700 ring-indigo-500/20 shadow-[0_0_30px_rgba(99,102,241,0.20)]',
            )}
          >
            {icon}
          </div>
          <div className="min-w-0 flex-1">
            <ToastPrimitive.Title className="text-sm font-semibold text-ink-900">
              {item.title}
            </ToastPrimitive.Title>
            {item.description ? (
              <ToastPrimitive.Description className="mt-0.5 text-sm text-ink-600">
                {item.description}
              </ToastPrimitive.Description>
            ) : null}
          </div>
          <ToastPrimitive.Close asChild>
            <button
              className={clsx(
                'rounded-2xl p-2 text-ink-600 transition',
                'hover:bg-black/[0.05] active:scale-[0.98]',
                'focus:outline-none focus:ring-2 focus:ring-indigo-500/20',
              )}
              onClick={onDismiss}
              aria-label="Dismiss"
            >
              <X className="h-4 w-4" />
            </button>
          </ToastPrimitive.Close>
        </div>
      </motion.div>
    </ToastPrimitive.Root>
  )
}
