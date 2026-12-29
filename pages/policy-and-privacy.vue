<script setup lang="ts">
import { useI18n } from '~/composables/useI18n'

const { t } = useI18n()
await navigateTo('/privacy', { redirectCode: 301 })
</script>

<template>
  <div class="section text--center">
    <p>{{ t('legal.redirectingTo') }} <nuxt-link to="/privacy">{{ t('nav.privacy') }}</nuxt-link>...</p>
  </div>
</template>
