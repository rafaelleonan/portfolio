import { computed } from 'vue'
import { useCookie, useState } from '#app'

export type ConsentOptions = {
  essential: true // Sempre true
  analytics: boolean
  feedback: boolean
}

const CONSENT_STORAGE_KEY = 'cookie_consent'
const VISUALIZE_STORAGE_KEY = 'visualize_consent'
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365

const isExplicitlyFalse = (val: unknown): boolean =>
  val === false || val === 'false' || val === '0' || val === 0

const parseStoredConsent = (raw: unknown): ConsentOptions | null => {
  if (!raw) return null
  if (typeof raw === 'object') {
    const obj = raw as Partial<ConsentOptions>
    return {
      essential: true,
      analytics: Boolean(obj.analytics),
      feedback: Boolean(obj.feedback),
    }
  }
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw) as Partial<ConsentOptions>
      return {
        essential: true,
        analytics: Boolean(parsed.analytics),
        feedback: Boolean(parsed.feedback),
      }
    } catch {
      return null
    }
  }
  return null
}

const readBrowserCookie = (name: string): string | null => {
  if (!import.meta.client) return null
  const prefix = `${name}=`
  const found = document.cookie.split('; ').find((row) => row.startsWith(prefix))
  if (!found) return null
  return decodeURIComponent(found.slice(prefix.length))
}

const readPersistedVisualize = (cookieVal: unknown): boolean => {
  if (import.meta.client) {
    try {
      const lsVal = window.localStorage.getItem(VISUALIZE_STORAGE_KEY)
      if (lsVal !== null) return !isExplicitlyFalse(lsVal)
    } catch {
      // storage indisponível
    }
    const rawCookie = readBrowserCookie(VISUALIZE_STORAGE_KEY)
    if (rawCookie !== null) return !isExplicitlyFalse(rawCookie)
  }
  if (cookieVal === undefined || cookieVal === null) return true
  return !isExplicitlyFalse(cookieVal)
}

export const useConsent = () => {
  const consentCookie = useCookie<ConsentOptions>('cookie_consent', {
    maxAge: COOKIE_MAX_AGE,
    path: '/',
    sameSite: 'lax',
    default: () => ({ essential: true, analytics: false, feedback: false }),
  })

  const visualizeConsentCookie = useCookie<boolean>('visualize_consent', {
    maxAge: COOKIE_MAX_AGE,
    path: '/',
    sameSite: 'lax',
    default: () => true,
  })

  const consent = useState<ConsentOptions>('cookieConsent', () => ({
    essential: true,
    analytics: Boolean(consentCookie.value?.analytics),
    feedback: Boolean(consentCookie.value?.feedback),
  }))

  // Inicia fechado no SSR/pre-render para evitar flash em visitantes que já aceitaram
  const visualizeConsent = useState<boolean>('visualizeConsent', () => false)

  const syncConsentFromStorage = () => {
    if (!import.meta.client) return

    let storedConsent: ConsentOptions | null = null
    try {
      storedConsent = parseStoredConsent(window.localStorage.getItem(CONSENT_STORAGE_KEY))
    } catch {
      // storage indisponível
    }
    if (!storedConsent) {
      storedConsent = parseStoredConsent(readBrowserCookie(CONSENT_STORAGE_KEY))
    }
    if (!storedConsent && consentCookie.value) {
      storedConsent = parseStoredConsent(consentCookie.value)
    }
    if (storedConsent) {
      consent.value = storedConsent
    }

    const shouldShow = readPersistedVisualize(visualizeConsentCookie.value)
    visualizeConsent.value = shouldShow
    visualizeConsentCookie.value = shouldShow
  }

  const toggleConsentCookie = (value: boolean) => {
    visualizeConsentCookie.value = value
    if (import.meta.client) {
      try {
        window.localStorage.setItem(VISUALIZE_STORAGE_KEY, String(value))
      } catch {
        // storage indisponível
      }
      document.cookie = `${VISUALIZE_STORAGE_KEY}=${encodeURIComponent(String(value))}; max-age=${COOKIE_MAX_AGE}; path=/; samesite=lax`
    }
  }

  const toggleConsent = (value: boolean) => {
    visualizeConsent.value = value
  }

  const persistConsent = (normalized: ConsentOptions) => {
    consent.value = normalized
    consentCookie.value = normalized
    if (import.meta.client) {
      const serialized = JSON.stringify(normalized)
      try {
        window.localStorage.setItem(CONSENT_STORAGE_KEY, serialized)
      } catch {
        // storage indisponível
      }
      document.cookie = `${CONSENT_STORAGE_KEY}=${encodeURIComponent(serialized)}; max-age=${COOKIE_MAX_AGE}; path=/; samesite=lax`
    }
    toggleConsent(false)
    toggleConsentCookie(false)
  }

  const setConsent = (options: ConsentOptions) => {
    persistConsent({
      essential: true,
      analytics: Boolean(options.analytics),
      feedback: Boolean(options.feedback),
    })
  }

  const resetConsent = () => {
    persistConsent({ essential: true, analytics: false, feedback: false })
  }

  const acceptFeedbackConsent = () => {
    setConsent({
      essential: true,
      analytics: Boolean(consent.value.analytics),
      feedback: true,
    })
  }

  const openConsentSettings = () => {
    toggleConsent(true)
  }

  const hasFeedbackConsent = computed<boolean>(() => Boolean(consent.value.feedback))

  /**
   * Guarda de segurança extra para validação no momento do submit:
   * confere estado reativo + cookie real `cookie_consent` (protege contra remoção de `disabled` via DevTools).
   */
  const canSubmitForms = (): boolean => {
    const stateAllowed = Boolean(consent.value.feedback)
    const cookieAllowed = Boolean(consentCookie.value?.feedback)

    if (!stateAllowed || !cookieAllowed) {
      return false
    }

    if (import.meta.client) {
      const raw = readBrowserCookie(CONSENT_STORAGE_KEY)
      if (!raw) return false
      const parsed = parseStoredConsent(raw)
      return parsed?.feedback === true
    }

    return true
  }

  return {
    consent,
    hasFeedbackConsent,
    visualizeConsentCookie,
    visualizeConsent,
    syncConsentFromStorage,
    toggleConsent,
    toggleConsentCookie,
    setConsent,
    resetConsent,
    acceptFeedbackConsent,
    openConsentSettings,
    canSubmitForms,
  }
}
