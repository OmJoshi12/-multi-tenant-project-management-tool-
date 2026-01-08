import { env } from './env'
import { getStoredValue, setStoredValue } from './storage'

const KEY = 'pms:orgSlug'

export function getOrgSlug(): string {
  try {
    const v = getStoredValue(KEY)
    if (v && typeof v === 'string' && v.trim().length > 0) {
      return v.trim().toLowerCase()
    }
    const defaultSlug = env.defaultOrgSlug.trim().toLowerCase()
    // Set it in storage so it persists (only in browser)
    if (defaultSlug && typeof window !== 'undefined') {
      try {
        setStoredValue(KEY, defaultSlug)
      } catch {
        // Ignore storage errors
      }
    }
    return defaultSlug
  } catch (error) {
    console.error('Error getting org slug:', error)
    return env.defaultOrgSlug.trim().toLowerCase()
  }
}

export function setOrgSlug(slug: string): void {
  setStoredValue(KEY, slug.trim().toLowerCase())
}
