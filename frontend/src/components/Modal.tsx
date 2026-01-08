import type { ReactNode } from 'react'

import * as Dialog from '@radix-ui/react-dialog'
import clsx from 'clsx'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

import { springSoft } from '../lib/motion'
import { Glass } from './Glass'

type Props = {
  open: boolean
  title: string
  children: ReactNode
  onClose: () => void
  variant?: 'default' | 'fullscreen'
}

export function Modal({ open, title, children, onClose, variant = 'default' }: Props) {
  return (
    <Dialog.Root open={open} onOpenChange={(v: boolean) => (v ? null : onClose())}>
      <AnimatePresence>
        {open ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                className={clsx(
                  'fixed inset-0 z-50',
                  variant === 'fullscreen'
                    ? 'bg-black/35 backdrop-blur-md dark:bg-black/80 dark:backdrop-blur-xl'
                    : 'bg-black/30 backdrop-blur-sm dark:bg-black/70 dark:backdrop-blur-md',
                )}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              />
            </Dialog.Overlay>

            <Dialog.Content asChild>
              <motion.div
                className={clsx(
                  'fixed inset-0 z-50 p-4',
                  variant === 'fullscreen'
                    ? 'flex items-center justify-center'
                    : 'flex items-center justify-center',
                )}
                initial={{ opacity: 0, y: 12, scale: 0.985, filter: 'blur(10px)' }}
                animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: 10, scale: 0.985, filter: 'blur(12px)' }}
                transition={springSoft}
              >
                <Glass
                  tone="panel"
                  className={clsx(
                    'relative w-full overflow-hidden p-0',
                    variant === 'fullscreen'
                      ? 'max-w-5xl rounded-3xl h-[min(860px,calc(100vh-32px))]'
                      : 'max-w-2xl rounded-3xl',
                  )}
                >
                  <div className="absolute inset-0 opacity-30 bg-gradient-to-br from-indigo-500/25 via-violet-500/10 to-cyan-500/20" />
                  <div className="relative">
                    <div className="flex items-center justify-between px-5 py-4">
                      <Dialog.Title className="text-sm font-semibold text-ink-900 dark:text-white">
                        {title}
                      </Dialog.Title>
                      <Dialog.Close asChild>
                        <button
                          className={clsx(
                            'rounded-2xl p-2 text-ink-600 transition',
                            'hover:bg-black/[0.05] active:scale-[0.98]',
                            'focus:outline-none focus:ring-2 focus:ring-indigo-500/25',
                            'dark:text-white/70 dark:hover:bg-white/10',
                          )}
                          aria-label="Close"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </Dialog.Close>
                    </div>
                    <div
                      className={clsx(
                        'px-5 pb-5',
                        variant === 'fullscreen' ? 'h-[calc(100%-64px)] overflow-auto' : null,
                      )}
                    >
                      {children}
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
