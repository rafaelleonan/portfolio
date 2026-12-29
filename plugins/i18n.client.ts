import { useI18n } from '~/composables/useI18n'

export default defineNuxtPlugin((nuxtApp) => {
  if (!import.meta.client) return

  const { hydrateLocale } = useI18n()

  // Aplica o idioma salvo/detectado somente após a hidratação do DOM prerenderizado (pt-BR),
  // evitando hydration mismatch em classes/atributos ativos (ex.: LanguageSwitcher).
  nuxtApp.hook('app:mounted', () => {
    hydrateLocale()
  })
})
