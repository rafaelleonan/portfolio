<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from 'vue'
import SplashScreen from '~/components/SplashScreen.vue'
import { useDynamicFavicon } from '~/composables/useDynamicFavicon'
import { useI18n } from '~/composables/useI18n'
import { useLoadingController } from '~/composables/useLoading'
import { usePortfolioData } from '~/composables/usePortfolioData'
import { useTheme } from '~/composables/useTheme'

const MIN_SPLASH_DURATION_MS = 3100

useDynamicFavicon()
const { t, hydrateLocale } = useI18n()
const loader = useLoadingController()
const { loadPortfolioData, profile, projects } = usePortfolioData()

let dismissTimer: ReturnType<typeof setTimeout> | null = null
let readingProgressTimer: ReturnType<typeof setInterval> | null = null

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

watch(
  () => loader.dismissedByUser.value,
  (dismissed) => {
    if (!dismissed || !import.meta.client) return
    clearSplashTimers()
    document.body.classList.remove('overflow--hidden')
  }
)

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
          t('loading.stageAssetsProgress', { completed, total })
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
  if (remainingMs <= 0 || loader.hasCompletedInitialLoad.value || loader.dismissedByUser.value) {
    return Promise.resolve()
  }

  return new Promise((resolve) => {
    clearSplashTimers()
    const start = performance.now()
    loader.startStage('ready', t('loading.stagePreparing'))

    readingProgressTimer = setInterval(() => {
      if (loader.hasCompletedInitialLoad.value || loader.dismissedByUser.value) {
        clearSplashTimers()
        resolve()
        return
      }

      const elapsed = performance.now() - start
      const ratio = Math.min(1, elapsed / remainingMs)
      loader.updateStageProgress(
        'ready',
        ratio,
        ratio >= 0.92 ? t('loading.allReady') : t('loading.stagePreparing')
      )

      if (ratio >= 1) {
        clearSplashTimers()
        resolve()
      }
    }, 60)
  })
}

onMounted(async () => {
  useTheme()
  hydrateLocale()

  // Guarda explícita: executa uma única vez por carregamento/reload completo da página.
  // Navegações SPA internas ou remounts nunca reabrem a SplashScreen.
  if (!loader.beginInitialLoad()) {
    return
  }

  clearSplashTimers()
  const splashStartTime = performance.now()
  document.body.classList.add('overflow--hidden')

  try {
    loader.startStage('init', t('loading.stageInitPrefs'))
    loader.completeStage('init')

    loader.startStage('data', t('loading.stageDataSync'))
    await loadPortfolioData()
    loader.completeStage('data')

    loader.startStage('assets', t('loading.stageAssets'))
    const criticalAssets: string[] = [profile.value.photoUrl, '/og-image.png']
    const firstProjectImage = projects.value[0]?.images?.[0]?.src
    if (firstProjectImage) {
      criticalAssets.push(firstProjectImage)
    }
    await preloadCriticalAssets(criticalAssets)
    loader.completeStage('assets')

    loader.allowManualContinue()
    const elapsed = performance.now() - splashStartTime
    const remaining = Math.max(0, MIN_SPLASH_DURATION_MS - elapsed)
    await waitSmoothRemainingReadingTime(remaining)

    if (!loader.hasCompletedInitialLoad.value && !loader.dismissedByUser.value) {
      loader.finish()
    }
  } finally {
    if (!loader.hasCompletedInitialLoad.value && !loader.dismissedByUser.value) {
      dismissTimer = setTimeout(() => {
        document.body.classList.remove('overflow--hidden')
        loader.dismiss()
      }, 360)
    } else {
      document.body.classList.remove('overflow--hidden')
    }
  }
})

onBeforeUnmount(() => {
  clearSplashTimers()
  if (import.meta.client) {
    document.body.classList.remove('overflow--hidden')
  }
})
</script>

<template>
  <SplashScreen />
  <NuxtLayout />
</template>

<style lang="scss" src="assets/style/app.scss"></style>
