<script setup lang="ts">
import { computed } from 'vue'
import LegalDocumentView from '~/components/LegalDocumentView.vue'
import { useI18n } from '~/composables/useI18n'
import { usePortfolioData } from '~/composables/usePortfolioData'
import { useSeo } from '~/composables/useSeo'
import { SITE_URL } from '~/data/fallback-data'

const { htmlLang } = useI18n()
const { getLegalDocument } = usePortfolioData()
const termsDoc = computed(() => getLegalDocument('terms'))

const webPageJsonLd = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: termsDoc.value.title,
  description: termsDoc.value.summary,
  url: `${SITE_URL}/terms`,
  inLanguage: htmlLang.value,
}))

useSeo(
  computed(() => termsDoc.value.title),
  computed(() => termsDoc.value.summary),
  undefined,
  webPageJsonLd
)
</script>

<template>
  <LegalDocumentView :document="termsDoc" :show-consent-action="false" />
</template>
