import { motion, AnimatePresence } from 'framer-motion'
import {
  FolderKanban,
  LayoutDashboard,
  Menu,
  ChevronLeft,
  Plus,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import clsx from 'clsx'
import { spring } from '../lib/motion'
import { useSidebar } from '../lib/sidebar'

type NavItem = {
  label: string
  icon: React.ReactNode
  path: string
  badge?: number
}

const navItems: NavItem[] = [
  {
    label: 'Dashboard',
    icon: <LayoutDashboard className="h-5 w-5" />,
    path: '/',
  },
  {
    label: 'Projects',
    icon: <FolderKanban className="h-5 w-5" />,
    path: '/',
  },
]

export function Sidebar() {
  const { collapsed, setCollapsed } = useSidebar()
  const location = useLocation()
  const navigate = useNavigate()
  const currentPath = location.pathname

  const isActive = (path: string) => {
    if (path === '/') {
      return currentPath === '/'
    }
    return currentPath.startsWith(path)
  }

  return (
    <>
      {/* Toggle Button */}
      <motion.button
        onClick={() => setCollapsed(!collapsed)}
        className={clsx(
          'fixed z-50 flex h-10 w-10 items-center justify-center rounded-xl',
          'bg-white/90 backdrop-blur-xl ring-1 ring-black/10 shadow-xl',
          'hover:bg-white hover:shadow-2xl transition-all',
          'dark:bg-slate-700/90 dark:ring-white/20 dark:hover:bg-slate-600/90',
          'text-ink-700 dark:text-white/90',
        )}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        initial={{ opacity: 0, x: -10 }}
        animate={{
          opacity: 1,
          x: 0,
          left: collapsed ? 16 : 272,
        }}
        transition={spring}
      >
        {collapsed ? <Menu className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
      </motion.button>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{
          width: collapsed ? 0 : 256,
          opacity: collapsed ? 0 : 1,
        }}
        transition={spring}
        className={clsx(
          'fixed left-0 top-0 z-40 h-screen border-r overflow-hidden',
          'bg-gradient-to-b from-white/95 via-white/90 to-white/95 backdrop-blur-2xl',
          'border-black/10 shadow-[4px_0_24px_rgba(0,0,0,0.04)]',
          'dark:from-slate-900/95 dark:via-slate-900/90 dark:to-slate-900/95',
          'dark:border-white/15 dark:shadow-[4px_0_24px_rgba(0,0,0,0.6)]',
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex h-16 items-center gap-3 border-b border-black/10 px-6 dark:border-white/15 dark:bg-white/5"
              >
                <Link
                  to="/"
                  className="flex items-center gap-3"
                  onClick={(e) => {
                    if (currentPath === '/') e.preventDefault()
                  }}
                >
                  <motion.div
                    className="relative h-10 w-10 overflow-hidden rounded-2xl ring-1 ring-black/10 dark:ring-white/20 shadow-lg"
                    initial={{ scale: 0.98, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={spring}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400" />
                    <div className="absolute inset-0 opacity-60 blur-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400" />
                  </motion.div>
                  <div className="leading-tight">
                    <div className="text-sm font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-400">
                      ProjectFlow
                    </div>
                    <div className="text-[10px] text-ink-600 dark:text-white/50">
                      Premium SaaS
                    </div>
                  </div>
                </Link>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
            {!collapsed ? (
              <motion.button
                type="button"
                className={clsx(
                  'mb-3 flex w-full items-center gap-2 rounded-2xl px-3 py-2.5 text-sm font-semibold transition',
                  'bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 text-white shadow-[0_16px_55px_rgba(99,102,241,0.25)]',
                  'hover:brightness-[1.02] active:brightness-[0.98]',
                )}
                onClick={() => navigate('/?create=1')}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={spring}
              >
                <Plus className="h-4 w-4" />
                New project
              </motion.button>
            ) : null}
            <AnimatePresence>
              {!collapsed &&
                navItems.map((item, index) => {
                  const active = isActive(item.path)
                  return (
                    <motion.div
                      key={item.path}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ ...spring, delay: index * 0.03 }}
                    >
                      <Link
                        to={item.path}
                        className={clsx(
                          'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
                          active
                            ? 'bg-gradient-to-r from-indigo-500/20 to-violet-500/20 text-ink-900 shadow-[0_4px_16px_rgba(99,102,241,0.25)] dark:bg-gradient-to-r dark:from-indigo-500/30 dark:to-violet-500/30 dark:text-white dark:shadow-[0_4px_16px_rgba(99,102,241,0.40)]'
                            : 'text-ink-600 hover:bg-black/5 hover:text-ink-900 dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white',
                        )}
                        onClick={(e) => {
                          if (item.path === currentPath) e.preventDefault()
                        }}
                      >
                        {active && (
                          <motion.div
                            className="absolute left-0 top-1/2 h-8 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-indigo-500 to-violet-500 shadow-[0_0_16px_rgba(99,102,241,0.60)]"
                            layoutId="activeIndicator"
                            transition={spring}
                          />
                        )}
                        <div
                          className={clsx(
                            'transition-colors shrink-0',
                            active
                              ? 'text-indigo-600 dark:text-indigo-400'
                              : 'text-ink-500 group-hover:text-ink-700 dark:text-white/60 dark:group-hover:text-white/90',
                          )}
                        >
                          {item.icon}
                        </div>
                        <AnimatePresence>
                          {!collapsed && (
                            <motion.span
                              initial={{ opacity: 0, width: 0 }}
                              animate={{ opacity: 1, width: 'auto' }}
                              exit={{ opacity: 0, width: 0 }}
                              className="flex-1 whitespace-nowrap"
                            >
                              {item.label}
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </Link>
                    </motion.div>
                  )
                })}
            </AnimatePresence>
          </nav>

          {/* Footer */}
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="border-t border-black/10 p-4 dark:border-white/15"
              >
                <div className="rounded-xl bg-gradient-to-br from-indigo-500/15 via-violet-500/15 to-cyan-500/15 p-3 backdrop-blur-sm ring-1 ring-black/10 dark:from-indigo-500/30 dark:via-violet-500/30 dark:to-cyan-500/30 dark:ring-white/20 shadow-lg">
                  <div className="text-xs font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-400">
                    Upgrade to Pro
                  </div>
                  <div className="mt-1 text-[10px] text-ink-600 dark:text-white/60">
                    Unlock advanced features
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.aside>
    </>
  )
}
