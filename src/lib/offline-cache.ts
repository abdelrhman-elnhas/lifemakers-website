const PREFIX = 'lm-offline:'
const MAX_ITEMS = 10

export type OfflineKey = 'campaigns' | 'cases' | 'achievements'

export interface OfflinePayload<T> {
  savedAt: number
  items: T[]
}

export function saveOffline<T>(key: OfflineKey, items: T[]) {
  if (typeof window === 'undefined') return
  try {
    const payload: OfflinePayload<T> = {
      savedAt: Date.now(),
      items: items.slice(0, MAX_ITEMS),
    }
    window.localStorage.setItem(PREFIX + key, JSON.stringify(payload))
  } catch {
    // storage full or blocked: ignore, this is only a bonus feature
  }
}

export function loadOffline<T>(key: OfflineKey): OfflinePayload<T> | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(PREFIX + key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<OfflinePayload<T>>
    if (!Array.isArray(parsed?.items)) return null
    return {
      savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : Date.now(),
      items: parsed.items,
    }
  } catch {
    return null
  }
}


export function loadOffline<T>(key: OfflineKey): OfflinePayload<T> | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(PREFIX + key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<OfflinePayload<T>>
    if (!Array.isArray(parsed?.items)) return null
    return {
      savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : Date.now(),
      items: parsed.items,
    }
  } catch {
    return null
  }
}