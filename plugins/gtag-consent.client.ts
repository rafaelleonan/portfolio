import { useConsent } from '~/composables/useConsent'

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const gaId = typeof config.public.gaId === 'string' ? config.public.gaId.trim() : ''
  if (!gaId) return

  const { consent } = useConsent()
  const { gtag } = useGtag()

  if (consent.value.analytics) {
    try {
      gtag('consent', 'update', {
        analytics_storage: 'granted',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
      })
    } catch {
      // gtag opcional
    }
  }
})
