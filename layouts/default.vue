<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import AppHeader from '~/layouts/AppHeader.vue'
import AppFooter from '~/layouts/AppFooter.vue'
import AnimatedBackground from '~/components/AnimatedBackground.vue'
import ImageLightbox from '~/components/ImageLightbox.vue'
import SplashScreen from '~/components/SplashScreen.vue'
import Notification from '~/components/Notification.vue'
import { useLoadingController } from '~/composables/useLoading'
import { usePortfolioData } from '~/composables/usePortfolioData'
import { useTheme } from '~/composables/useTheme'

const SPLASH_SESSION_KEY = 'rl_splash_seen_v1'
const MIN_SPLASH_DURATION_MS = 3100

const loader = useLoadingController()
const { loadPortfolioData, profile, projects } = usePortfolioData()
const router = useRouter()

let dismissTimer: ReturnType<typeof setTimeout> | null = null
let readingProgressTimer: ReturnType<typeof setInterval> | null = null

watch(
  () => router.currentRoute.value.fullPath,
  () => {
    if (!import.meta.client) return
    const main = document.querySelector('main')
    if (main) main.scrollTo({ top: 0, behavior: 'smooth' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
)

watch(
  () => loader.dismissedByUser.value,
  (dismissed) => {
    if (!dismissed || !import.meta.client) return
    clearSplashTimers()
    markSplashSeenInSession()
    document.documentElement.classList.remove('splash-pending')
    document.body.classList.remove('overflow--hidden')
  }
)

function clearSplashTimers() {
  if (dismissTimer) {
    clearTimeout(dismissTimer)
    dismissTimer = null
  }
  if (readingProgressTimer) {
    clearInterval(readingProgressTimer)
    readingProgressTimer = null
  }
}

const preloadCriticalAssets = async (urls: string[]): Promise<void> => {
  const uniqueUrls = Array.from(new Set(urls.filter(Boolean)))
  if (uniqueUrls.length === 0) return

  let completed = 0
  const total = uniqueUrls.length

  const loadSingle = (url: string) =>
    new Promise<void>((resolve) => {
      const img = new Image()
      const done = () => {
        completed += 1
        loader.updateStageProgress(
          'assets',
          completed / total,
          `Carregando assets críticos (${completed}/${total})...`
        )
        resolve()
      }

      const safetyTimeout = setTimeout(done, 1800)
      img.onload = () => {
        clearTimeout(safetyTimeout)
        done()
      }
      img.onerror = () => {
        clearTimeout(safetyTimeout)
        done()
      }
      img.src = url
    })

  await Promise.all(uniqueUrls.map(loadSingle))
}

const waitSmoothRemainingReadingTime = (remainingMs: number): Promise<void> => {
  if (remainingMs <= 0 || loader.dismissedByUser.value) {
    return Promise.resolve()
  }

  return new Promise((resolve) => {
    const start = performance.now()
    loader.startStage('ready', 'Preparando experiência...')

    readingProgressTimer = setInterval(() => {
      if (loader.dismissedByUser.value) {
        clearSplashTimers()
        resolve()
        return
      }

      const elapsed = performance.now() - start
      const ratio = Math.min(1, elapsed / remainingMs)
      loader.updateStageProgress('ready', ratio, ratio >= 0.92 ? 'Tudo pronto!' : 'Preparando experiência...')

      if (ratio >= 1) {
        if (readingProgressTimer) {
          clearInterval(readingProgressTimer)
          readingProgressTimer = null
        }
        resolve()
      }
    }, 60)
  })
}

const hasSeenSplashInSession = (): boolean => {
  try {
    return window.sessionStorage.getItem(SPLASH_SESSION_KEY) === '1'
  } catch {
    return true
  }
}

const markSplashSeenInSession = (): void => {
  try {
    window.sessionStorage.setItem(SPLASH_SESSION_KEY, '1')
  } catch {
    // ignore private browsing quota errors
  }
}

onMounted(async () => {
  useTheme()

  // Roda o SplashScreen apenas 1 vez por sessão (sem alternar ou reexibir após reload/navegação)
  if (hasSeenSplashInSession()) {
    document.documentElement.classList.remove('splash-pending')
    loader.dismiss()
    await loadPortfolioData()
    return
  }

  const splashStartTime = performance.now()
  loader.reset()
  document.body.classList.add('overflow--hidden')
  await nextTick()
  // SplashScreen já está montado em z-index 9999; remove a máscara pré-hidratação sem flash da home
  document.documentElement.classList.remove('splash-pending')

  try {
    loader.startStage('init', 'Inicializando tema e preferências...')
    loader.completeStage('init')

    loader.startStage('data', 'Sincronizando dados do portfólio...')
    await loadPortfolioData()
    loader.completeStage('data')

    loader.startStage('assets', 'Preparando assets críticos...')
    const criticalAssets: string[] = [profile.value.photoUrl, '/images/og-image.png']
    const firstProjectImage = projects.value[0]?.images?.[0]?.src
    if (firstProjectImage) {
      criticalAssets.push(firstProjectImage)
    }
    await preloadCriticalAssets(criticalAssets)
    loader.completeStage('assets')

    // Permite que o usuário continue manualmente se quiser, mantendo leitura confortável por ~3,1s
    loader.allowManualContinue()
    const elapsed = performance.now() - splashStartTime
    const remaining = Math.max(0, MIN_SPLASH_DURATION_MS - elapsed)
    await waitSmoothRemainingReadingTime(remaining)

    if (!loader.dismissedByUser.value) {
      loader.finish()
      markSplashSeenInSession()
    }
  } finally {
    if (!loader.dismissedByUser.value) {
      dismissTimer = setTimeout(() => {
        document.body.classList.remove('overflow--hidden')
        loader.dismiss()
      }, 380)
    } else {
      document.body.classList.remove('overflow--hidden')
    }
  }
})

onBeforeUnmount(() => {
  clearSplashTimers()
  if (import.meta.client) {
    document.documentElement.classList.remove('splash-pending')
    document.body.classList.remove('overflow--hidden')
  }
})
</script>

<template>
  <AnimatedBackground />
  <Notification />
  <ImageLightbox />
  <SplashScreen />
  <PolicyAndPrivacy v-if="!loader.isLoading.value" />
  <AppHeader />
  <main>
    <NuxtPage />
  </main>
  <AppFooter />
</template>
