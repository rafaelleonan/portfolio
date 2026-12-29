import { computed } from 'vue'
import ptBR from '~/locales/pt-BR.json'
import en from '~/locales/en.json'
import es from '~/locales/es.json'
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE_NAME,
  LOCALE_META,
  LOCALE_STORAGE_KEY,
  SUPPORTED_LOCALES,
  detectBrowserLocale,
  normalizeLocale,
  type Locale,
} from '~/types/i18n'

type MessageTree = Record<string, unknown>

const MESSAGES: Record<Locale, MessageTree> = {
  'pt-BR': ptBR as MessageTree,
  en: en as MessageTree,
  es: es as MessageTree,
}

function getNestedValue(source: MessageTree, path: string): unknown {
  const parts = path.split('.')
  let current: unknown = source

  for (const part of parts) {
    if (current && typeof current === 'object' && part in (current as Record<string, unknown>)) {
      current = (current as Record<string, unknown>)[part]
    } else {
      return undefined
    }
  }

  return current
}

function interpolate(template: string, params?: Record<string, string | number>): string {
  if (!params) return template
  return template.replace(/\{(\w+)\}/g, (match, token: string) => {
    if (token in params) {
      return String(params[token])
    }
    return match
  })
}

export function translateForLocale(
  targetLocale: Locale,
  key: string,
  params?: Record<string, string | number>
): string {
  const localized = getNestedValue(MESSAGES[targetLocale], key)
  if (typeof localized === 'string') {
    return interpolate(localized, params)
  }

  const fallback = getNestedValue(MESSAGES[DEFAULT_LOCALE], key)
  if (typeof fallback === 'string') {
    return interpolate(fallback, params)
  }

  return key
}

export function getMessagesNodeForLocale<T>(targetLocale: Locale, key: string): T {
  const localized = getNestedValue(MESSAGES[targetLocale], key)
  if (localized !== undefined) {
    return localized as T
  }
  return getNestedValue(MESSAGES[DEFAULT_LOCALE], key) as T
}

export function readSavedLocale(): Locale | null {
  if (!import.meta.client) return null

  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY)
    const normalized = normalizeLocale(stored)
    if (normalized) {
      return normalized
    }
  } catch {
    // ignore storage errors
  }

  try {
    const cookieParts = document.cookie.split(';')
    for (const part of cookieParts) {
      const [rawName, ...rest] = part.trim().split('=')
      if (rawName === LOCALE_COOKIE_NAME) {
        const decoded = decodeURIComponent(rest.join('='))
        const normalized = normalizeLocale(decoded)
        if (normalized) {
          return normalized
        }
      }
    }
  } catch {
    // ignore cookie errors
  }

  return null
}

export function resolveInitialClientLocale(): Locale {
  const saved = readSavedLocale()
  if (saved) return saved
  return detectBrowserLocale(navigator.languages, navigator.language)
}

export function persistLocale(locale: Locale): void {
  if (!import.meta.client) return

  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale)
  } catch {
    // ignore storage quota errors
  }

  try {
    document.cookie = `${LOCALE_COOKIE_NAME}=${encodeURIComponent(locale)}; Path=/; Max-Age=31536000; SameSite=Lax`
  } catch {
    // ignore cookie errors
  }
}

export const useI18n = () => {
  const locale = useState<Locale>('app-locale', () => DEFAULT_LOCALE)
  const isLocaleHydrated = useState<boolean>('app-locale-hydrated', () => false)

  const setLocale = (nextLocale: Locale | string, options: { persist?: boolean } = {}) => {
    const normalized = normalizeLocale(nextLocale)
    if (!normalized) return
    locale.value = normalized

    if (import.meta.client) {
      document.documentElement.lang = LOCALE_META[normalized].htmlLang
      if (options.persist !== false) {
        persistLocale(normalized)
      }
    }
  }

  const hydrateLocale = () => {
    if (!import.meta.client || isLocaleHydrated.value) return
    isLocaleHydrated.value = true
    const resolved = resolveInitialClientLocale()
    setLocale(resolved, { persist: false })
  }

  const meta = computed(() => LOCALE_META[locale.value] ?? LOCALE_META[DEFAULT_LOCALE])
  const intlLocale = computed(() => meta.value.intlLocale)
  const htmlLang = computed(() => meta.value.htmlLang)
  const ogLocale = computed(() => meta.value.ogLocale)
  const alternateOgLocales = computed(() =>
    SUPPORTED_LOCALES.filter((code) => code !== locale.value).map(
      (code) => LOCALE_META[code].ogLocale
    )
  )
  const availableLocales = computed(() => SUPPORTED_LOCALES.map((code) => LOCALE_META[code]))

  const t = (key: string, params?: Record<string, string | number>): string =>
    translateForLocale(locale.value, key, params)

  const tm = <T>(key: string): T => getMessagesNodeForLocale<T>(locale.value, key)

  return {
    locale,
    isLocaleHydrated,
    meta,
    intlLocale,
    htmlLang,
    ogLocale,
    alternateOgLocales,
    availableLocales,
    setLocale,
    hydrateLocale,
    t,
    tm,
  }
}
