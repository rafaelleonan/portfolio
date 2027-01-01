<template>
  <Transition name="splash-fade">
    <div
      v-if="isLoading"
      class="splash-screen"
      role="status"
      aria-live="polite"
      :aria-label="t('loading.ariaLabel')"
      data-nosnippet
    >
      <div class="splash-screen__backdrop" aria-hidden="true"></div>
      <div class="content-splash-screen" :class="{ 'is-fonts-ready': fontsReady }">
        <div class="passagem-biblica">
          <p class="passagem-biblica__quote" v-html="fraseAtual.html"></p>
          <span class="passagem-biblica__meta">
            — <strong class="author">{{ fraseAtual.autor }}</strong>
            <template v-if="fraseAtual.referencia"> ({{ fraseAtual.referencia }})</template>
          </span>
        </div>

        <div class="loader-content">
          <div class="splash-brand-logo" aria-hidden="true">
            <BrandLogo :size="58" surface="auto" />
          </div>
          <div class="loader-text typing-text">
            rafaelleonan.com.br
          </div>

          <p class="loader-phrase">{{ loadingPhrase }}</p>

          <div
            class="progress-bar-container"
            role="progressbar"
            :aria-valuenow="displayProgress"
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div
              class="progress-bar"
              :style="{ transform: `scaleX(${displayProgress / 100})` }"
            ></div>
            <span class="progress-bar-text">
              {{ stageLabel }} ({{ displayProgress }}%)
            </span>
          </div>

          <div class="splash-actions">
            <div class="splash-legal-links">
              <nuxt-link to="/privacy" @click="handleDismissSplash">{{ t('nav.privacyShort') }}</nuxt-link>
              <span aria-hidden="true">•</span>
              <nuxt-link to="/terms" @click="handleDismissSplash">{{ t('nav.terms') }}</nuxt-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from '~/composables/useI18n'
import { useLoadingController } from '~/composables/useLoading'
import { usePortfolioData } from '~/composables/usePortfolioData'

interface QuoteItem {
  html: string
  autor: string
  referencia?: string
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

const { t, tm } = useI18n()
const { isLoading, progress, stageLabel, dismiss } = useLoadingController()
const { splashPhrases } = usePortfolioData()

const handleDismissSplash = () => {
  dismiss(true)
}

const displayProgress = ref(0)
const fontsReady = ref(false)
let rafId: number | null = null
let phraseIntervalId: ReturnType<typeof setInterval> | null = null
let fontsFallbackTimer: ReturnType<typeof setTimeout> | null = null

const quotes = computed<QuoteItem[]>(() => {
  const remote = splashPhrases.value
  if (remote.length > 0) {
    return remote.map((item) => ({
      html: `<i>"${escapeHtml(item.text)}"</i>`,
      autor: item.author || 'Rafael Leonan',
      referencia: item.reference || undefined,
    }))
  }
  return tm<QuoteItem[]>('loading.quotes') || []
})
const loadingPhrases = computed<string[]>(() => tm<string[]>('loading.phrases') || [])

function pickIndexWithoutRepeat(length: number, storageKey: string): number {
  if (length <= 1) return 0
  let lastIndex = -1

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const stored = window.localStorage.getItem(storageKey)
      if (stored !== null) {
        lastIndex = Number.parseInt(stored, 10)
      }
    } catch {
      lastIndex = -1
    }
  }

  let nextIndex = Math.floor(Math.random() * length)
  while (nextIndex === lastIndex) {
    nextIndex = Math.floor(Math.random() * length)
  }

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(storageKey, String(nextIndex))
    } catch {
      // ignore storage quota errors
    }
  }

  return nextIndex
}

const currentQuoteIndex = ref(0)
const currentPhraseIndex = ref(0)

const fraseAtual = computed<QuoteItem>(() => {
  const list = quotes.value
  return list[currentQuoteIndex.value] ?? list[0] ?? { html: '', autor: '' }
})

const loadingPhrase = computed<string>(() => {
  const list = loadingPhrases.value
  return list[currentPhraseIndex.value] ?? list[0] ?? ''
})

const animateProgressTo = (target: number) => {
  if (typeof window === 'undefined') {
    displayProgress.value = target
    return
  }

  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }

  const startValue = displayProgress.value
  const delta = target - startValue
  if (delta <= 0) {
    displayProgress.value = Math.max(startValue, target)
    return
  }

  const duration = Math.min(420, Math.max(160, delta * 8))
  let startTime: number | null = null

  const step = (timestamp: number) => {
    if (startTime === null) startTime = timestamp
    const elapsed = timestamp - startTime
    const ratio = Math.min(1, elapsed / duration)
    // easeOutCubic
    const eased = 1 - Math.pow(1 - ratio, 3)
    displayProgress.value = Math.round(startValue + delta * eased)

    if (ratio < 1) {
      rafId = requestAnimationFrame(step)
    } else {
      displayProgress.value = target
      rafId = null
    }
  }

  rafId = requestAnimationFrame(step)
}

watch(
  () => quotes.value.length,
  (len) => {
    if (len > 0 && currentQuoteIndex.value >= len) {
      currentQuoteIndex.value = pickIndexWithoutRepeat(len, 'rl_last_quote_idx')
    }
  }
)

watch(progress, (next) => {
  animateProgressTo(next)
})

onMounted(() => {
  currentQuoteIndex.value = pickIndexWithoutRepeat(quotes.value.length, 'rl_last_quote_idx')
  currentPhraseIndex.value = pickIndexWithoutRepeat(
    loadingPhrases.value.length,
    'rl_last_loading_phrase_idx'
  )

  if (typeof document !== 'undefined' && 'fonts' in document) {
    fontsFallbackTimer = setTimeout(() => {
      fontsReady.value = true
    }, 800)
    document.fonts.ready.then(() => {
      if (fontsFallbackTimer !== null) {
        clearTimeout(fontsFallbackTimer)
        fontsFallbackTimer = null
      }
      fontsReady.value = true
    })
  } else {
    fontsReady.value = true
  }

  if (progress.value > 0) {
    animateProgressTo(progress.value)
  }

  phraseIntervalId = setInterval(() => {
    const total = loadingPhrases.value.length
    if (total <= 1) return
    let nextIdx = Math.floor(Math.random() * total)
    while (nextIdx === currentPhraseIndex.value) {
      nextIdx = Math.floor(Math.random() * total)
    }
    currentPhraseIndex.value = nextIdx
  }, 2400)
})

onBeforeUnmount(() => {
  if (fontsFallbackTimer !== null) {
    clearTimeout(fontsFallbackTimer)
    fontsFallbackTimer = null
  }
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
  if (phraseIntervalId !== null) {
    clearInterval(phraseIntervalId)
    phraseIntervalId = null
  }
})
</script>

<style scoped lang="scss">
@use "assets/style/variables" as *;

/* Sem transição de entrada: a Splash já nasce visível em opacity: 1 (zero flash da Home).
   Apenas fade-out suave único ao finalizar o carregamento inicial. */
.splash-fade-leave-active {
  transition: opacity 400ms cubic-bezier(0.22, 1, 0.36, 1), transform 400ms cubic-bezier(0.22, 1, 0.36, 1);
  pointer-events: none;
}

.splash-fade-leave-to {
  opacity: 0;
  transform: scale(1.015);
}

@keyframes typing {
  from {
    width: 0;
  }
  to {
    width: 19ch;
  }
}

@keyframes blink-caret {
  from,
  to {
    border-color: transparent;
  }
  50% {
    border-color: var(--color-solid-brown-3);
  }
}

@keyframes orbFloat {
  0% {
    transform: translate3d(-4%, -3%, 0) scale(1);
    opacity: 0.55;
  }
  100% {
    transform: translate3d(4%, 3%, 0) scale(1.08);
    opacity: 0.85;
  }
}

.typing-text {
  display: inline-block;
  padding-right: 4px;
  white-space: nowrap;
  overflow: hidden;
  font-size: $rl-app-desktop-fs-xl;
  text-align: center;
  border-right: 0.14em solid var(--color-solid-brown-3);
  margin: 0 auto;
  letter-spacing: 0.12em;
  animation:
    typing 1.6s steps(19, end) forwards,
    blink-caret 0.75s step-end infinite;
  font-family: "Fira Code", "Courier New", monospace;
}

.splash-screen {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100dvh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: var(--bg-gradient-1);
  z-index: 9999;
  overflow: hidden;

  &__backdrop {
    position: absolute;
    inset: -15%;
    background: radial-gradient(
      circle at 30% 30%,
      rgba(200, 173, 140, 0.18),
      transparent 55%
    ),
    radial-gradient(
      circle at 75% 75%,
      rgba(27, 41, 50, 0.25),
      transparent 55%
    );
    will-change: transform, opacity;
    animation: orbFloat 10s ease-in-out infinite alternate;
    pointer-events: none;
  }

  .content-splash-screen {
    position: relative;
    z-index: 1;
    height: 100%;
    width: 100%;
    max-width: 960px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: center;
    padding: 48px 32px 56px;

    .passagem-biblica,
    .loader-text,
    .loader-phrase,
    .progress-bar-text,
    .splash-actions {
      opacity: 0;
      transition: opacity 180ms ease-out;
    }

    .typing-text {
      animation: none;
    }

    &.is-fonts-ready {
      .passagem-biblica,
      .loader-text,
      .loader-phrase,
      .progress-bar-text,
      .splash-actions {
        opacity: 1;
      }

      .typing-text {
        animation:
          typing 1.6s steps(19, end) forwards,
          blink-caret 0.75s step-end infinite;
      }
    }

    .passagem-biblica {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      text-align: center;
      gap: 16px;
      max-width: 780px;

      &__quote {
        margin: 0;
        color: var(--color-solid-brown-1);
        font-size: clamp(1.25rem, 2.6vw, 2.15rem);
        line-height: 1.45;
        font-weight: 300;
      }

      &__meta {
        color: var(--color-solid-brown-4);
        font-size: clamp(0.95rem, 1.4vw, 1.2rem);
        font-weight: 400;

        .author {
          font-weight: 700;
        }
      }
    }

    .loader-content {
      width: min(560px, 100%);
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      gap: 12px;

      .splash-brand-logo {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 10px;
        border-radius: 16px;
        background-color: var(--bg-opacity-1);
        border: 1px solid var(--surface-card-border);
        margin-bottom: 4px;
      }

      .loader-text {
        font-weight: 700;
        color: var(--color-solid-brown-1);
      }

      .loader-phrase {
        margin: 0;
        font-size: $rl-app-desktop-fs-sm;
        color: var(--color-solid-blue-2);
        text-align: center;
        min-height: 1.4em;
        opacity: 0.9;
      }

      .progress-bar-container {
        width: 100%;
        height: 32px;
        background-color: var(--bg-opacity-1);
        border-radius: $rl-app-desktop-br-md;
        border: 1px solid var(--br-solid-brown);
        position: relative;
        overflow: hidden;

        .progress-bar {
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, $rl-app-brown-600, $rl-app-brown-500);
          transform-origin: left center;
          will-change: transform;
        }

        .progress-bar-text {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 2;
          font-size: $rl-app-desktop-fs-sm;
          font-weight: 600;
          color: var(--color-solid-brown-progress);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 100%;
          padding: 0 12px;
        }
      }

      .splash-actions {
        margin-top: 8px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
      }

      .splash-legal-links {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: $rl-app-desktop-fs-xs;
        color: var(--text-muted);

        a {
          color: var(--color-solid-brown-4);
          opacity: 0.85;
          transition: opacity 200ms ease;

          &:hover {
            opacity: 1;
            text-decoration: underline;
          }
        }
      }
    }
  }
}

@media (max-width: 600px) {
  .typing-text {
    font-size: $rl-app-desktop-fs-lg;
  }

  .splash-screen {
    .content-splash-screen {
      padding: 28px 18px 36px;

      .loader-content {
        .progress-bar-container {
          height: 28px;

          .progress-bar-text {
            font-size: $rl-app-desktop-fs-xs;
          }
        }
      }
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .typing-text,
  .splash-screen__backdrop {
    animation: none !important;
  }

  .typing-text {
    width: auto;
    border-right: none;
  }
}
</style>
