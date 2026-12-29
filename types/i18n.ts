export type Locale = 'pt-BR' | 'en' | 'es'
export type SecondaryLocale = Exclude<Locale, 'pt-BR'>

export const DEFAULT_LOCALE: Locale = 'pt-BR'
export const SUPPORTED_LOCALES: readonly Locale[] = ['pt-BR', 'en', 'es'] as const
export const LOCALE_STORAGE_KEY = 'rl_locale'
export const LOCALE_COOKIE_NAME = 'rl_locale'

export interface LocaleMetadata {
  code: Locale
  shortLabel: string
  nativeLabel: string
  htmlLang: string
  ogLocale: string
  intlLocale: string
}

export const LOCALE_META: Record<Locale, LocaleMetadata> = {
  'pt-BR': {
    code: 'pt-BR',
    shortLabel: 'PT',
    nativeLabel: 'Português',
    htmlLang: 'pt-BR',
    ogLocale: 'pt_BR',
    intlLocale: 'pt-BR',
  },
  en: {
    code: 'en',
    shortLabel: 'EN',
    nativeLabel: 'English',
    htmlLang: 'en',
    ogLocale: 'en_US',
    intlLocale: 'en-US',
  },
  es: {
    code: 'es',
    shortLabel: 'ES',
    nativeLabel: 'Español',
    htmlLang: 'es',
    ogLocale: 'es_ES',
    intlLocale: 'es-ES',
  },
}

export function isSupportedLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (SUPPORTED_LOCALES as readonly string[]).includes(value)
}

export function normalizeLocale(value: unknown): Locale | null {
  if (typeof value !== 'string') return null
  const normalized = value.trim().replace(/_/g, '-').toLowerCase()
  if (!normalized) return null
  if (normalized === 'pt' || normalized.startsWith('pt-')) return 'pt-BR'
  if (normalized === 'en' || normalized.startsWith('en-')) return 'en'
  if (normalized === 'es' || normalized.startsWith('es-')) return 'es'
  return null
}

export function detectBrowserLocale(languages?: readonly string[], fallbackLanguage?: string): Locale {
  const candidates: string[] = []
  if (Array.isArray(languages)) {
    candidates.push(...languages)
  }
  if (fallbackLanguage) {
    candidates.push(fallbackLanguage)
  }

  for (const raw of candidates) {
    const matched = normalizeLocale(raw)
    if (matched) return matched
  }

  return DEFAULT_LOCALE
}
