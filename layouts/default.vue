<script setup lang="ts">
import { watch } from 'vue'
import { useRouter } from 'vue-router'
import AppHeader from '~/layouts/AppHeader.vue'
import AppFooter from '~/layouts/AppFooter.vue'
import AnimatedBackground from '~/components/AnimatedBackground.vue'
import ImageLightbox from '~/components/ImageLightbox.vue'
import Notification from '~/components/Notification.vue'
import { useLoadingController } from '~/composables/useLoading'

const loader = useLoadingController()
const router = useRouter()

watch(
  () => router.currentRoute.value.fullPath,
  () => {
    if (!import.meta.client) return
    const main = document.querySelector('main')
    if (main) main.scrollTo({ top: 0, behavior: 'smooth' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
)
</script>

<template>
  <AnimatedBackground />
  <Notification />
  <ImageLightbox />
  <PolicyAndPrivacy v-if="!loader.isLoading.value" />
  <AppHeader />
  <main>
    <NuxtPage />
  </main>
  <AppFooter />
</template>
