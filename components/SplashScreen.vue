<template>
  <Transition name="splash-fade">
    <div
      v-if="isLoading"
      class="splash-screen"
      role="status"
      aria-live="polite"
      aria-label="Carregando portfólio de Rafael Leonan"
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

          <ul class="loader-stages" aria-hidden="true">
            <li
              v-for="stage in stages"
              :key="stage.id"
              class="loader-stages__dot"
              :class="{ 'is-done': stage.completed }"
              :title="stage.label"
            ></li>
          </ul>

          <div class="splash-actions">
            <button
              v-if="canContinue"
              type="button"
              class="splash-continue-btn"
              @click="handleContinueNow"
            >
              <span>Continuar</span>
              <span class="material-icons" aria-hidden="true">arrow_forward</span>
            </button>
            <div class="splash-legal-links">
              <nuxt-link to="/privacy" @click="handleContinueNow">Privacidade</nuxt-link>
              <span aria-hidden="true">•</span>
              <nuxt-link to="/terms" @click="handleContinueNow">Termos de Uso</nuxt-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useLoadingController } from '~/composables/useLoading'

interface QuoteItem {
  html: string
  autor: string
  referencia?: string
}

const { isLoading, progress, stageLabel, stages, canContinue, dismiss } = useLoadingController()

const handleContinueNow = () => {
  dismiss(true)
}

const displayProgress = ref(0)
const fontsReady = ref(false)
let rafId: number | null = null
let phraseIntervalId: ReturnType<typeof setInterval> | null = null
let fontsFallbackTimer: ReturnType<typeof setTimeout> | null = null

const QUOTES: QuoteItem[] = [
  {
    html: '<i>"Eu sou o <b class="text--weight-700">caminho</b>, a <b class="text--weight-700">verdade</b>, e a <b class="text--weight-700">vida</b>; ninguém vem ao Pai, senão por mim."</i>',
    autor: 'Jesus Cristo',
    referencia: 'João 14:6',
  },
  {
    html: '<i>"<b class="text--weight-700">Tudo posso</b> naquele que me fortalece."</i>',
    autor: 'Apóstolo Paulo',
    referencia: 'Filipenses 4:13',
  },
  {
    html: '<i>"<b class="text--weight-700">O Senhor</b> é o meu pastor; nada me faltará."</i>',
    autor: 'Rei Davi',
    referencia: 'Salmos 23:1',
  },
  {
    html: '<i>"<b class="text--weight-700">Não fui eu que lhe ordenei?</b> Seja <b class="text--weight-700">forte</b> e <b class="text--weight-700">corajoso</b>! Não se apavore nem desanime."</i>',
    autor: 'Deus',
    referencia: 'Josué 1:9',
  },
  {
    html: '<i>"Busquem, pois, em <b class="text--weight-700">primeiro lugar</b> o <b class="text--weight-700">Reino de Deus</b> e a sua justiça."</i>',
    autor: 'Jesus Cristo',
    referencia: 'Mateus 6:33',
  },
  {
    html: '<i>"O <b class="text--weight-700">amor</b> é paciente, o amor é bondoso. <b class="text--weight-700">Tudo sofre</b>, tudo crê, tudo espera, tudo suporta."</i>',
    autor: 'Apóstolo Paulo',
    referencia: '1 Coríntios 13:4-7',
  },
  {
    html: '<i>"Pois eu bem sei os <b class="text--weight-700">planos</b> que tenho para vocês, planos de fazê-los <b class="text--weight-700">prosperar</b> e não de causar dano."</i>',
    autor: 'Deus',
    referencia: 'Jeremias 29:11',
  },
  {
    html: '<i>"Entregue o seu <b class="text--weight-700">caminho</b> ao Senhor; <b class="text--weight-700">confie nele</b>, e ele agirá."</i>',
    autor: 'Rei Davi',
    referencia: 'Salmos 37:5',
  },
  {
    html: '<i>"Lâmpada para os meus pés é a <b class="text--weight-700">tua palavra</b> e <b class="text--weight-700">luz</b>, para o meu caminho."</i>',
    autor: 'Salmista',
    referencia: 'Salmos 119:105',
  },
  {
    html: '<i>"O coração do homem traça o seu caminho, mas o <b class="text--weight-700">Senhor</b> lhe <b class="text--weight-700">dirige os passos</b>."</i>',
    autor: 'Salomão',
    referencia: 'Provérbios 16:9',
  },
  {
    html: '<i>"Vinde a mim, todos os que estais <b class="text--weight-700">cansados e sobrecarregados</b>, e eu vos <b class="text--weight-700">aliviarei</b>."</i>',
    autor: 'Jesus Cristo',
    referencia: 'Mateus 11:28',
  },
  {
    html: '<i>"A <b class="text--weight-700">alegria</b> do Senhor é a vossa <b class="text--weight-700">força</b>."</i>',
    autor: 'Neemias',
    referencia: 'Neemias 8:10',
  },
  {
    html: '<i>"Consagre ao Senhor tudo o que você faz, e os seus <b class="text--weight-700">planos serão bem-sucedidos</b>."</i>',
    autor: 'Salomão',
    referencia: 'Provérbios 16:3',
  },
  {
    html: '<i>"Tudo o que fizerem, façam de <b class="text--weight-700">todo o coração</b>, como para o Senhor."</i>',
    autor: 'Apóstolo Paulo',
    referencia: 'Colossenses 3:23',
  },
  {
    html: '<i>"Porque para Deus <b class="text--weight-700">nada é impossível</b>."</i>',
    autor: 'Lucas',
    referencia: 'Lucas 1:37',
  },
  {
    html: '<i>"Sede firmes, <b class="text--weight-700">constantes</b> e sempre abundantes na obra do Senhor."</i>',
    autor: 'Apóstolo Paulo',
    referencia: '1 Coríntios 15:58',
  },
]

const LOADING_PHRASES: string[] = [
  'Conectando ideias, código limpo e arquitetura escalável...',
  'Sincronizando projetos, experiências e certificações...',
  'Afinando microinterações e contraste visual...',
  'Compilando histórias de código em produção...',
  'Preparando APIs, interfaces e detalhes de cada projeto...',
  'Ajustando pixels e performance para qualquer tela...',
  'Carregando dados em tempo real com cache inteligente...',
  'Construindo software com propósito e consistência...',
  'Do banco de dados ao pixel final: quase tudo pronto...',
  'Validando rotas, assets críticos e preferências de tema...',
  'Organizando stack, trajetória e currículo dinâmico...',
  'Transformando requisitos complexos em experiências simples...',
  'Polindo componentes Vue 3, TypeScript e SCSS puro...',
  'Checando conexões seguras e fallback offline...',
  'Quase lá — preparando a vitrine de projetos...',
  'Café pronto, build limpo e interface no ar em instantes...',
]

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

const fraseAtual = ref<QuoteItem>(QUOTES[0])
const loadingPhrase = ref<string>(LOADING_PHRASES[0])
let lastPhraseIndex = 0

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

watch(progress, (next) => {
  animateProgressTo(next)
})

onMounted(() => {
  const quoteIdx = pickIndexWithoutRepeat(QUOTES.length, 'rl_last_quote_idx')
  fraseAtual.value = QUOTES[quoteIdx]

  lastPhraseIndex = pickIndexWithoutRepeat(LOADING_PHRASES.length, 'rl_last_loading_phrase_idx')
  loadingPhrase.value = LOADING_PHRASES[lastPhraseIndex]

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
    let nextIdx = Math.floor(Math.random() * LOADING_PHRASES.length)
    while (nextIdx === lastPhraseIndex && LOADING_PHRASES.length > 1) {
      nextIdx = Math.floor(Math.random() * LOADING_PHRASES.length)
    }
    lastPhraseIndex = nextIdx
    loadingPhrase.value = LOADING_PHRASES[nextIdx]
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
          padding: 0 12px;
        }
      }

      .loader-stages {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        list-style: none;
        padding: 0;
        margin: 4px 0 0;

        &__dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background-color: var(--br-solid-blue-1);
          opacity: 0.45;
          transition: transform 240ms ease, background-color 240ms ease, opacity 240ms ease;

          &.is-done {
            background-color: $rl-app-brown-500;
            opacity: 1;
            transform: scale(1.2);
          }
        }
      }

      .splash-actions {
        margin-top: 8px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
      }

      .splash-continue-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 7px 16px;
        border-radius: 999px;
        border: 1px solid var(--br-solid-brown);
        background-color: var(--bg-opacity-1);
        color: var(--color-solid-brown-1);
        font-size: $rl-app-desktop-fs-xs;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        cursor: pointer;
        transition: transform 200ms ease, background-color 200ms ease;

        .material-icons {
          font-size: 15px;
        }

        &:hover,
        &:focus-visible {
          transform: translateY(-1px);
          background-color: var(--bg-solid-brown-1);
        }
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
