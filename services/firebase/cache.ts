import type { CacheEnvelope } from '~/types/portfolio'

const CACHE_PREFIX = 'rl_portfolio_cache_v1:'
const CACHE_VERSION = 1
const DEFAULT_TTL_MS = 1000 * 60 * 15 // 15 minutos

const memoryCache = new Map<string, CacheEnvelope<unknown>>()

export function readCache<T>(key: string, ttlMs: number = DEFAULT_TTL_MS): T | null {
  const fullKey = `${CACHE_PREFIX}${key}`
  const now = Date.now()

  const memEntry = memoryCache.get(fullKey) as CacheEnvelope<T> | undefined
  if (memEntry && memEntry.version === CACHE_VERSION && now - memEntry.timestamp < ttlMs) {
    return memEntry.data
  }

  if (typeof window === 'undefined' || !window.localStorage) {
    return null
  }

  try {
    const raw = window.localStorage.getItem(fullKey)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CacheEnvelope<T>
    if (
      !parsed ||
      parsed.version !== CACHE_VERSION ||
      typeof parsed.timestamp !== 'number' ||
      now - parsed.timestamp >= ttlMs
    ) {
      window.localStorage.removeItem(fullKey)
      return null
    }
    memoryCache.set(fullKey, parsed as CacheEnvelope<unknown>)
    return parsed.data
  } catch {
    return null
  }
}

export function writeCache<T>(key: string, data: T): void {
  const fullKey = `${CACHE_PREFIX}${key}`
  const envelope: CacheEnvelope<T> = {
    data,
    timestamp: Date.now(),
    version: CACHE_VERSION,
  }

  memoryCache.set(fullKey, envelope as CacheEnvelope<unknown>)

  if (typeof window === 'undefined' || !window.localStorage) {
    return
  }

  try {
    window.localStorage.setItem(fullKey, JSON.stringify(envelope))
  } catch {
    // Quota exceeded or private browsing — memory cache remains active
  }
}

export function clearCache(key?: string): void {
  if (key) {
    const fullKey = `${CACHE_PREFIX}${key}`
    memoryCache.delete(fullKey)
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.removeItem(fullKey)
      } catch {
        // ignore
      }
    }
    return
  }

  memoryCache.clear()
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const keysToRemove: string[] = []
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i)
        if (k && k.startsWith(CACHE_PREFIX)) {
          keysToRemove.push(k)
        }
      }
      keysToRemove.forEach((k) => window.localStorage.removeItem(k))
    } catch {
      // ignore
    }
  }
}
