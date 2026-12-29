<script setup lang="ts">
import { computed } from 'vue'
import LegalDocumentView from '~/components/LegalDocumentView.vue'
import { useI18n } from '~/composables/useI18n'
import { usePortfolioData } from '~/composables/usePortfolioData'
import { useSeo } from '~/composables/useSeo'
import { SITE_URL } from '~/data/fallback-data'

const { htmlLang } = useI18n()
const { getLegalDocument } = usePortfolioData()
const privacyDoc = computed(() => getLegalDocument('privacy'))

const webPageJsonLd = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: privacyDoc.value.title,
  description: privacyDoc.value.summary,
  url: `${SITE_URL}/privacy`,
  inLanguage: htmlLang.value,
}))

useSeo(
  computed(() => privacyDoc.value.title),
  computed(() => privacyDoc.value.summary),
  undefined,
  webPageJsonLd
)
</script>

<template>
  <LegalDocumentView :document="privacyDoc" :show-consent-action="true" />
</template>
