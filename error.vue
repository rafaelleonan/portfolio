<script setup lang="ts">
import type { NuxtError } from '#app'
import { computed, onMounted } from 'vue'
import { useHead } from '#imports'
import BrandLogo from '~/components/BrandLogo.vue'
import { useDynamicFavicon } from '~/composables/useDynamicFavicon'
import { useI18n } from '~/composables/useI18n'
import { useTheme } from '~/composables/useTheme'

const props = defineProps<{
  error?: NuxtError
}>()

useDynamicFavicon()
const { t, htmlLang, hydrateLocale } = useI18n()

const statusCode = computed(() => props.error?.statusCode || 404)
const isNotFound = computed(() => statusCode.value === 404)

const handleError = () => clearError({ redirect: '/' })

onMounted(() => {
  useTheme()
  hydrateLocale()
})

useHead(() => ({
  htmlAttrs: {
    lang: htmlLang.value,
  },
  title: isNotFound.value
    ? `${t('error.notFoundTitle')} (404)`
    : t('error.genericTitle'),
  meta: [
    { name: 'robots', content: 'noindex, nofollow' },
  ],
}))
</script>

<template>
  <main class="page-error">
    <div class="page-error__backdrop" aria-hidden="true"></div>

    <section
      class="content-error"
      role="region"
      aria-labelledby="error-page-title"
    >
      <div class="brand-badge">
        <BrandLogo :size="54" surface="auto" :decorative="false" />
      </div>

      <span class="code-error" aria-hidden="true">{{ statusCode }}</span>

      <h1 id="error-page-title" class="title-error">
        {{ isNotFound ? t('error.notFoundTitle') : t('error.genericHeading') }}
      </h1>

      <p class="desc-error">
        {{
          isNotFound
            ? t('error.notFoundDesc')
            : props.error?.statusMessage || t('error.genericDesc')
        }}
      </p>

      <div class="actions-error">
        <button type="button" class="btn-error-back" @click="handleError">
          <span class="material-icons" aria-hidden="true">home</span>
          {{ t('error.backHome') }}
        </button>
      </div>
    </section>

    <footer class="error-footer">
      rafaelleonan.com.br
    </footer>
  </main>
</template>

<style scoped lang="scss">
@use "assets/style/variables" as *;

.page-error {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 20px;
  width: 100%;
  min-height: 100dvh;
  padding: 28px 20px;
  background: var(--bg-gradient-1);
  overflow: hidden;

  &__backdrop {
    position: absolute;
    inset: -15%;
    background:
      radial-gradient(
        circle at 28% 25%,
        rgba(200, 173, 140, 0.16),
        transparent 52%
      ),
      radial-gradient(
        circle at 76% 78%,
        rgba(27, 41, 50, 0.18),
        transparent 54%
      );
    pointer-events: none;
  }

  .content-error {
    position: relative;
    z-index: 1;
    background-color: var(--surface-card);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border: 1px solid var(--surface-card-border);
    padding: 40px 30px;
    max-width: 470px;
    width: 100%;
    border-radius: 18px;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 12px;
    box-shadow: 0 20px 44px var(--bs-solid-black-1);

    .brand-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 12px;
      border-radius: 16px;
      background-color: var(--bg-opacity-1);
      border: 1px solid var(--surface-card-border);
      margin-bottom: 6px;
    }

    .code-error {
      color: var(--color-solid-brown-3);
      font-size: clamp(3.2rem, 8vw, 4.1rem);
      font-weight: 800;
      line-height: 1;
      letter-spacing: 0.04em;
      font-family: "Fira Code", monospace;
    }

    .title-error {
      margin: 4px 0 0;
      color: var(--color-solid-blue-1);
      font-size: clamp(1.25rem, 3vw, 1.5rem);
      font-weight: 700;
    }

    .desc-error {
      margin: 0;
      color: var(--text-muted);
      font-size: $rl-app-desktop-fs-md;
      line-height: 1.6;
      max-width: 38ch;
    }

    .actions-error {
      margin-top: 14px;
      width: 100%;
      display: flex;
      justify-content: center;
    }

    .btn-error-back {
      display: inline-flex;
      justify-content: center;
      align-items: center;
      gap: 8px;
      width: 100%;
      max-width: 280px;
      padding: 13px 22px;
      background-color: $rl-app-blue-500;
      color: $rl-app-brown-100;
      border: 1px solid $rl-app-brown-500;
      border-radius: 10px;
      font-size: $rl-app-desktop-fs-sm;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      cursor: pointer;
      transition:
        transform 200ms ease,
        background-color 200ms ease,
        color 200ms ease,
        border-color 200ms ease;

      .material-icons {
        font-size: 18px;
      }

      &:hover {
        transform: translateY(-2px);
        background-color: $rl-app-brown-500;
        color: $rl-app-blue-900;
      }

      &:active {
        transform: translateY(0);
      }
    }
  }

  .error-footer {
    position: relative;
    z-index: 1;
    font-family: "Fira Code", monospace;
    font-size: $rl-app-desktop-fs-xs;
    letter-spacing: 0.08em;
    color: var(--text-muted);
    opacity: 0.85;
  }
}

:global([data-theme='dark']) .page-error .content-error .btn-error-back {
  background-color: $rl-app-brown-500;
  color: $rl-app-blue-900;
  border-color: $rl-app-brown-500;

  &:hover {
    background-color: $rl-app-brown-300;
    border-color: $rl-app-brown-300;
    color: $rl-app-blue-900;
  }
}

@media (max-width: 480px) {
  .page-error {
    .content-error {
      padding: 32px 22px;
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .page-error .content-error .btn-error-back {
    transition: none;

    &:hover {
      transform: none;
    }
  }
}
</style>
