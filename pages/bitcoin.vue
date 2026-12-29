<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import { useSeo } from '~/composables/useSeo'

const { t } = useI18n()

useSeo(
  computed(() => t('bitcoin.seoTitle')),
  computed(() => t('bitcoin.seoDesc'))
)
</script>

<template>
  <h1>{{ t('bitcoin.heading') }}</h1>
</template>

<style scoped>

</style>