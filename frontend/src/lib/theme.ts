import { getStoredValue, setStoredValue } from './storage'

type Theme = 'light' | 'dark'

const KEY = 'pms:theme'

export function getTheme(): Theme {
  const v = getStoredValue(KEY)
  if (v === 'dark') return 'dark'
  return 'light'
}

export function setTheme(theme: Theme): void {
  setStoredValue(KEY, theme)
  applyTheme(theme)
}

export function applyTheme(theme: Theme): void {
  const root = document.documentElement
  if (theme === 'dark') root.classList.add('dark')
  else root.classList.remove('dark')
}
