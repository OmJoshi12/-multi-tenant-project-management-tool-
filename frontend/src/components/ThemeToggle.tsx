import * as Switch from '@radix-ui/react-switch'
import clsx from 'clsx'
import { MoonStar, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'

import { applyTheme, getTheme, setTheme } from '../lib/theme'

export function ThemeToggle() {
  const [theme, setThemeState] = useState<'light' | 'dark'>('light')

  useEffect(() => {
    const t = getTheme()
    setThemeState(t)
    applyTheme(t)
  }, [])

  const isDark = theme === 'dark'

  return (
    <div className="flex items-center gap-2">
      <div className={clsx('text-ink-600 dark:text-white/70', isDark ? 'opacity-60' : 'opacity-100')}>
        <Sun className="h-4 w-4" />
      </div>
      <Switch.Root
        checked={isDark}
        onCheckedChange={(checked: boolean) => {
          const next = checked ? 'dark' : 'light'
          setThemeState(next)
          setTheme(next)
        }}
        className={clsx(
          'relative h-7 w-12 rounded-full ring-1 ring-black/10 dark:ring-white/20',
          'bg-white/70 backdrop-blur-xl dark:bg-slate-700/60',
          'focus:outline-none focus:ring-2 focus:ring-indigo-500/25',
          'transition shadow-lg dark:shadow-[0_4px_20px_rgba(0,0,0,0.4)]',
        )}
      >
        <Switch.Thumb
          className={clsx(
            'block h-6 w-6 translate-x-0.5 rounded-full shadow-[0_10px_30px_rgba(15,23,42,0.25)]',
            'bg-gradient-to-br from-white to-white/70 dark:from-slate-200 dark:to-slate-400',
            'transition-transform data-[state=checked]:translate-x-[22px]',
          )}
        />
      </Switch.Root>
      <div className={clsx('text-ink-600 dark:text-white/70', isDark ? 'opacity-100' : 'opacity-60')}>
        <MoonStar className="h-4 w-4" />
      </div>
    </div>
  )
}
