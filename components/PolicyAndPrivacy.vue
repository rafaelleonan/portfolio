<template>
  <Transition name="fade">
    <div v-if="visualizeConsent" class="cookie-consent">
      <div v-if="showSettings" class="options-consent">
        <h3>Preferências de Cookies</h3>
        <p>
          Para mais informações sobre os dados utilizados, consulte nossa
          <nuxt-link to="/privacy">Política de Privacidade</nuxt-link>
          e os
          <nuxt-link to="/terms">Termos de Uso</nuxt-link>.
        </p>
        <form @submit.prevent="handleAcceptOptions">
          <label class="switch-checkbox">
            <input type="checkbox" disabled checked />
            <span class="slider">
              <span class="check-ball"></span>
            </span>
            Cookies Essenciais (Preferências de tema e privacidade)
          </label>
          <label class="switch-checkbox">
            <input v-model="analytics" type="checkbox" />
            <span class="slider">
              <span class="check-ball"></span>
            </span>
            Cookies de Análise (Google Analytics 4)
          </label>
          <label class="switch-checkbox">
            <input v-model="feedback" type="checkbox" />
            <span class="slider">
              <span class="check-ball"></span>
            </span>
            Envio de feedbacks e formulários
          </label>

          <div class="d-flex d-flex--align-center d-flex--justify-center d-flex--gap-12px w-100">
            <button type="submit">Salvar Preferências</button>
            <button type="button" @click="showSettings = false">Voltar</button>
          </div>
        </form>
      </div>
      <div v-else class="d-flex d-flex--column d-flex--align-center d-flex--justify-center d-flex--gap-20px">
        <p>
          Este site utiliza cookies para melhorar sua experiência.<br />
          Consulte a <nuxt-link to="/privacy">Política de Privacidade</nuxt-link>
          e os <nuxt-link to="/terms">Termos de Uso</nuxt-link>.
        </p>
        <div class="button-actions">
          <button type="button" @click="handleAcceptAll">Aceitar TODOS e Prosseguir</button>
          <button type="button" @click="showConfigureCookies">Configurar</button>
          <button type="button" @click="handleDecline">Recusar todos</button>
          <button
            v-if="consent.analytics || consent.feedback || !visualizeConsentCookie"
            type="button"
            @click="onlyClose"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useGtag, useNotifications, useRuntimeConfig } from '#imports'
import { useConsent } from '~/composables/useConsent'

const showSettings = ref(false)
const {
  consent,
  visualizeConsent,
  visualizeConsentCookie,
  syncConsentFromStorage,
  setConsent,
  resetConsent,
  toggleConsent,
  toggleConsentCookie,
} = useConsent()
const analytics = ref(consent.value.analytics)
const feedback = ref(consent.value.feedback)

onMounted(() => {
  syncConsentFromStorage()
  analytics.value = consent.value.analytics
  feedback.value = consent.value.feedback
  syncAnalyticsConsent(consent.value.analytics)
})

const { gtag } = useGtag()
const config = useRuntimeConfig()
const { addNotification } = useNotifications()

const syncAnalyticsConsent = (granted: boolean) => {
  if (!config.public.gaId) return
  try {
    gtag('consent', 'update', {
      analytics_storage: granted ? 'granted' : 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    })
  } catch {
    // gtag opcional
  }
}

const handleAcceptAll = () => {
  setConsent({
    essential: true,
    analytics: true,
    feedback: true,
  })
  syncAnalyticsConsent(true)
  showSettings.value = false
  addNotification('Preferências atualizadas com sucesso!', 'success', 6000)
}

const handleAcceptOptions = () => {
  setConsent({
    essential: true,
    analytics: analytics.value,
    feedback: feedback.value,
  })
  syncAnalyticsConsent(analytics.value)
  showSettings.value = false
  addNotification('Preferências atualizadas com sucesso!', 'success', 6000)
}

const handleDecline = () => {
  resetConsent()
  analytics.value = false
  feedback.value = false
  syncAnalyticsConsent(false)
  addNotification('Preferências atualizadas! Cookies opcionais bloqueados.', 'success', 6000)
}

const onlyClose = () => {
  toggleConsent(false)
  toggleConsentCookie(false)
}

const showConfigureCookies = () => {
  showSettings.value = true
  analytics.value = consent.value.analytics
  feedback.value = consent.value.feedback
}
</script>

<style scoped lang="scss">
@use "assets/style/policy_and_privacy" as *;
</style>
