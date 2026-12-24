import { computed } from 'vue'
import { useCookie, useState } from '#app'

export type ConsentOptions = {
  essential: true // Sempre true
  analytics: boolean
  feedback: boolean
}

export const useConsent = () => {
  const consentCookie = useCookie<ConsentOptions>('cookie_consent', {
    maxAge: 60 * 60 * 24 * 365,
    default: () => ({ essential: true, analytics: false, feedback: false }),
  })

  const consent = useState<ConsentOptions>('cookieConsent', () => ({
    essential: true,
    analytics: Boolean(consentCookie.value?.analytics),
    feedback: Boolean(consentCookie.value?.feedback),
  }))

  const visualizeConsentCookie = useCookie<boolean>('visualize_consent', {
    maxAge: 60 * 60 * 24 * 365,
    default: () => true,
  })

  const visualizeConsent = useState<boolean>(
    'visualizeConsent',
    () => Boolean(visualizeConsentCookie.value)
  )

  const toggleConsentCookie = (value: boolean) => {
    visualizeConsentCookie.value = value
  }

  const toggleConsent = (value: boolean) => {
    visualizeConsent.value = value
  }

  const setConsent = (options: ConsentOptions) => {
    const normalized: ConsentOptions = {
      essential: true,
      analytics: Boolean(options.analytics),
      feedback: Boolean(options.feedback),
    }
    consent.value = normalized
    consentCookie.value = normalized
    toggleConsent(false)
    toggleConsentCookie(false)
  }

  const resetConsent = () => {
    const cleared: ConsentOptions = { essential: true, analytics: false, feedback: false }
    consent.value = cleared
    consentCookie.value = cleared
    toggleConsent(false)
    toggleConsentCookie(false)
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
      const match = document.cookie
        .split('; ')
        .find((row) => row.startsWith('cookie_consent='))
      if (!match) return false
      try {
        const parsed = JSON.parse(decodeURIComponent(match.split('=').slice(1).join('='))) as Partial<ConsentOptions>
        return parsed.feedback === true
      } catch {
        return false
      }
    }

    return true
  }

  return {
    consent,
    hasFeedbackConsent,
    visualizeConsentCookie,
    visualizeConsent,
    toggleConsent,
    setConsent,
    resetConsent,
    acceptFeedbackConsent,
    openConsentSettings,
    canSubmitForms,
  }
}
