<script setup lang="ts">
import { ref, watch } from 'vue'
import { useI18n } from '~/composables/useI18n'

const { t } = useI18n()

const props = defineProps<{
  src: string
  alt?: string
  classImage?: string
  fallback?: string
}>()

const isLoading = ref(true)
const hasError = ref(false)

const fallbackImage = props.fallback || '/images/default.png'

watch(
  () => props.src,
  () => {
    isLoading.value = true
    hasError.value = false
  }
)

const onLoad = () => {
  isLoading.value = false
}

const onError = () => {
  isLoading.value = false
  hasError.value = true
}
</script>

<template>
  <div class="image-component">
    <div v-if="isLoading" class="spinner" aria-hidden="true"></div>
    <img
      :src="hasError ? fallbackImage : props.src"
      :alt="hasError ? t('common.imageNotLoaded') : (props.alt || '')"
      :class="props.classImage"
      loading="lazy"
      decoding="async"
      @load="onLoad"
      @error="onError"
    />
  </div>
</template>

<style scoped lang="scss">
@use "assets/style/variables" as *;

.image-component {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  min-width: 50px;
  min-height: 50px;
  width: 100%;
  height: 100%;

  img {
    width: 100%;
  }
}

.spinner {
  position: absolute;
  width: 34px;
  height: 34px;
  border: 3px solid rgba(200, 173, 140, 0.25);
  border-top-color: $rl-app-brown-500;
  border-radius: 50%;
  animation: spin 0.9s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
