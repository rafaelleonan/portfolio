<script setup lang="ts">
import { computed, ref } from 'vue'
import { useConsent } from '~/composables/useConsent'
import { useI18n } from '~/composables/useI18n'
import { useNotifications } from '~/composables/useNotifications'
import { usePortfolioData } from '~/composables/usePortfolioData'
import {
  downloadLegalPdf,
  generateLegalPdfBlobUrl,
} from '~/services/pdf/legalPdfGenerator'
import type { LegalDocument } from '~/types/portfolio'

const props = defineProps<{
  document: LegalDocument
  showConsentAction?: boolean
}>()

const { locale, t } = useI18n()
const { source } = usePortfolioData()
const { visualizeConsent, consent, toggleConsent } = useConsent()
const { addNotification } = useNotifications()
const isGeneratingPdf = ref(false)

const companionRoute = computed(() =>
  props.document.slug === 'privacy'
    ? { to: '/terms', label: t('legal.viewTerms') }
    : { to: '/privacy', label: t('legal.viewPrivacy') }
)

const sourceLabel = computed(() => {
  if (source.value === 'firestore') return t('legal.sourceFirestore')
  if (source.value === 'cache') return t('legal.sourceCache')
  return t('legal.sourceFallback')
})

const handleDownloadPdf = async () => {
  if (isGeneratingPdf.value) return
  isGeneratingPdf.value = true
  try {
    await downloadLegalPdf(props.document, locale.value)
    addNotification(t('legal.toastPdfSuccess', { title: props.document.title }), 'success', 5000)
  } catch {
    addNotification(t('legal.toastPdfError'), 'error', 6000)
  } finally {
    isGeneratingPdf.value = false
  }
}

const handlePreviewPdf = async () => {
  if (isGeneratingPdf.value) return
  isGeneratingPdf.value = true
  try {
    const blobUrl = await generateLegalPdfBlobUrl(props.document, locale.value)
    window.open(blobUrl, '_blank', 'noopener,noreferrer')
    setTimeout(() => URL.revokeObjectURL(blobUrl), 60000)
  } catch {
    addNotification(t('legal.toastPreviewError'), 'error', 6000)
  } finally {
    isGeneratingPdf.value = false
  }
}

const handleManageConsent = () => {
  if (visualizeConsent.value && (consent.value.feedback || consent.value.analytics)) {
    toggleConsent(false)
  } else if (!visualizeConsent.value) {
    toggleConsent(true)
  } else {
    addNotification(t('legal.toastChooseBanner'), 'info', 6000)
  }
}
</script>

<template>
  <section class="section legal-page">
    <div class="legal-toolbar">
      <div class="legal-toolbar__meta">
        <span class="legal-badge">{{ t('legal.version', { version: props.document.version }) }}</span>
        <span class="legal-badge">{{ t('legal.updatedAt', { date: props.document.updatedAt }) }}</span>
        <span class="legal-badge legal-badge--muted">{{ sourceLabel }}</span>
      </div>
      <div class="legal-toolbar__actions">
        <button
          type="button"
          class="legal-btn legal-btn--primary"
          :disabled="isGeneratingPdf"
          @click="handleDownloadPdf"
        >
          <span class="material-icons" aria-hidden="true">download</span>
          <span>{{ isGeneratingPdf ? t('legal.generatingPdf') : t('legal.downloadPdf') }}</span>
        </button>
        <button
          type="button"
          class="legal-btn"
          :disabled="isGeneratingPdf"
          @click="handlePreviewPdf"
        >
          <span class="material-icons" aria-hidden="true">visibility</span>
          <span>{{ t('legal.previewPdf') }}</span>
        </button>
        <button
          v-if="props.showConsentAction"
          type="button"
          class="legal-btn"
          @click="handleManageConsent"
        >
          <span class="material-icons" aria-hidden="true">tune</span>
          <span>{{ t('legal.manageCookies') }}</span>
        </button>
      </div>
    </div>

    <article class="legal-sheet">
      <header class="legal-sheet__header">
        <h1 class="legal-sheet__title">{{ props.document.title }}</h1>
        <p class="legal-sheet__subtitle">{{ props.document.subtitle }}</p>
        <p class="legal-sheet__dates">
          {{ t('legal.effectiveLine', { version: props.document.version, date: props.document.effectiveDate }) }}
        </p>
      </header>

      <div class="legal-sheet__body">
        <p class="legal-summary">{{ props.document.summary }}</p>

        <nav class="legal-toc" :aria-label="t('legal.tocAria')">
          <span class="legal-toc__label">{{ t('legal.tocLabel') }}</span>
          <ul>
            <li v-for="sec in props.document.sections" :key="sec.id">
              <a :href="`#${sec.id}`">{{ sec.heading }}</a>
            </li>
          </ul>
        </nav>

        <section
          v-for="sec in props.document.sections"
          :id="sec.id"
          :key="sec.id"
          class="legal-section"
        >
          <h2>{{ sec.heading }}</h2>
          <p v-for="(paragraph, pIdx) in sec.paragraphs" :key="pIdx">
            {{ paragraph }}
          </p>
          <ul v-if="sec.items && sec.items.length > 0" class="legal-section__list">
            <li v-for="(item, iIdx) in sec.items" :key="iIdx">{{ item }}</li>
          </ul>
        </section>

        <footer class="legal-sheet__footer">
          <span>
            {{ t('legal.contact') }}
            <a :href="`mailto:${props.document.contactEmail}`">{{ props.document.contactEmail }}</a>
          </span>
          <nuxt-link :to="companionRoute.to" class="legal-sheet__companion">
            {{ companionRoute.label }} →
          </nuxt-link>
        </footer>
      </div>
    </article>
  </section>
</template>

<style scoped lang="scss">
@use "assets/style/variables" as *;

.legal-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.legal-toolbar {
  width: min(940px, 100%);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  border-radius: 10px;
  background-color: var(--surface-card);
  border: 1px solid var(--surface-card-border);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);

  &__meta {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
}

.legal-badge {
  font-size: $rl-app-desktop-fs-xs;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
  background-color: var(--bg-opacity-1);
  border: 1px solid var(--surface-card-border);
  color: var(--color-solid-brown-4);

  &--muted {
    font-weight: 500;
    color: var(--text-muted);
  }
}

.legal-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 14px;
  border-radius: 8px;
  border: 1px solid var(--surface-card-border);
  background-color: var(--surface-card-strong);
  color: var(--color-solid-blue-1);
  font-size: $rl-app-desktop-fs-sm;
  font-weight: 600;
  cursor: pointer;
  transition: transform 200ms ease, border-color 200ms ease, background-color 200ms ease;

  .material-icons {
    font-size: 18px;
  }

  &:hover:not(:disabled) {
    transform: translateY(-1px);
    border-color: var(--br-solid-brown);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  &--primary {
    background-color: $rl-app-blue-500;
    border-color: $rl-app-brown-500;
    color: $rl-app-brown-100;

    &:hover:not(:disabled) {
      background-color: $rl-app-blue-700;
      color: $rl-app-white;
    }
  }
}

.legal-sheet {
  width: min(940px, 100%);
  border-radius: 12px;
  overflow: hidden;
  background-color: var(--surface-card-strong);
  border: 1px solid var(--surface-card-border);
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.14);

  &__header {
    background-color: $rl-app-blue-500;
    color: $rl-app-blue-50;
    border-bottom: 3px solid $rl-app-brown-500;
    padding: 28px 32px;
  }

  &__title {
    margin: 0;
    font-size: clamp(1.45rem, 2.6vw, 2rem);
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: $rl-app-white;
  }

  &__subtitle {
    margin: 8px 0 0;
    font-size: $rl-app-desktop-fs-md;
    color: $rl-app-brown-200;
  }

  &__dates {
    margin: 10px 0 0;
    font-size: $rl-app-desktop-fs-xs;
    color: $rl-app-blue-100;
    font-family: "Fira Code", monospace;
  }

  &__body {
    padding: 28px 32px 34px;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  &__footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding-top: 18px;
    border-top: 1px solid var(--br-solid-header-page);
    font-size: $rl-app-desktop-fs-sm;

    a {
      font-weight: 600;

      &:hover {
        text-decoration: underline;
      }
    }
  }

  &__companion {
    text-transform: uppercase;
    font-size: $rl-app-desktop-fs-xs;
    letter-spacing: 0.05em;
  }
}

.legal-summary {
  margin: 0;
  padding: 16px 18px;
  border-radius: 8px;
  background-color: var(--bg-opacity-1);
  border-left: 3px solid $rl-app-brown-500;
  font-size: $rl-app-desktop-fs-md;
  line-height: 1.65;
}

.legal-toc {
  padding: 16px 18px;
  border-radius: 8px;
  background-color: var(--surface-card);
  border: 1px solid var(--surface-card-border);

  &__label {
    display: block;
    font-size: $rl-app-desktop-fs-xs;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--color-solid-brown-4);
    margin-bottom: 10px;
  }

  ul {
    margin: 0;
    padding-left: 18px;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 6px 16px;
    font-size: $rl-app-desktop-fs-sm;

    a {
      color: var(--color-solid-blue-1);

      &:hover {
        color: var(--color-solid-brown-4);
        text-decoration: underline;
      }
    }
  }
}

.legal-section {
  scroll-margin-top: 100px;
  display: flex;
  flex-direction: column;
  gap: 10px;

  h2 {
    margin: 0;
    font-size: $rl-app-desktop-fs-lg;
    font-weight: 700;
    color: var(--color-solid-brown-4);
    border-bottom: 1px solid var(--br-solid-header-page);
    padding-bottom: 6px;
  }

  p {
    margin: 0;
    font-size: $rl-app-desktop-fs-md;
    line-height: 1.7;
  }

  &__list {
    margin: 2px 0 0;
    padding-left: 20px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    font-size: $rl-app-desktop-fs-md;
    line-height: 1.6;
    color: var(--text-muted);
  }
}

@media (max-width: 600px) {
  .legal-sheet {
    &__header,
    &__body {
      padding: 20px 16px;
    }
  }
}
</style>
