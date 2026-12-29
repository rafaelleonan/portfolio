<script setup lang="ts">
import type { NuxtError } from '#app'
import { computed } from 'vue'
import { useHead } from '#imports'
import { useI18n } from '~/composables/useI18n'

const props = defineProps<{
  error?: NuxtError
}>()

const { t, htmlLang } = useI18n()
const isNotFound = computed(() => props.error?.statusCode === 404)

const handleError = () => clearError({ redirect: '/' })

useHead(() => ({
  htmlAttrs: {
    lang: htmlLang.value,
  },
  title: isNotFound.value ? t('error.notFoundTitle') : t('error.genericTitle'),
}))
</script>

<template>
  <div class="page-error">
    <div class="content-error">
      <span class="code-error">{{ props.error?.statusCode || 500 }}</span>
      <h1 class="title-error">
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
          <span class="material-icons" aria-hidden="true">reply</span>
          {{ t('error.backHome') }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "assets/style/variables" as *;

.page-error {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  min-height: 100dvh;
  padding: 24px;
  background: var(--bg-gradient-1);

  .content-error {
    background-color: $rl-app-blue-500;
    border: 1px solid rgba(200, 173, 140, 0.35);
    padding: 36px 28px;
    max-width: 480px;
    width: 100%;
    border-radius: $rl-app-desktop-br-lg;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 14px;
    box-shadow: 0 20px 44px rgba(0, 0, 0, 0.3);

    .code-error {
      color: $rl-app-brown-500;
      font-size: 56px;
      font-weight: 800;
      line-height: 1;
      font-family: "Fira Code", monospace;
    }

    .title-error {
      margin: 0;
      color: $rl-app-blue-50;
      font-size: $rl-app-desktop-fs-xl;
      font-weight: 700;
    }

    .desc-error {
      margin: 0;
      color: $rl-app-blue-100;
      font-size: $rl-app-desktop-fs-md;
      line-height: 1.5;
    }

    .actions-error {
      margin-top: 8px;
      width: 100%;
      display: flex;
      justify-content: center;
    }

    .btn-error-back {
      display: inline-flex;
      justify-content: center;
      align-items: center;
      gap: 8px;
      min-width: 220px;
      padding: 12px 20px;
      background-color: $rl-app-brown-500;
      color: $rl-app-blue-900;
      border: 1px solid $rl-app-brown-500;
      border-radius: $rl-app-desktop-br-md;
      font-size: $rl-app-desktop-fs-sm;
      font-weight: 700;
      text-transform: uppercase;
      cursor: pointer;
      transition: transform 200ms ease, background-color 200ms ease, color 200ms ease;

      &:hover {
        transform: translateY(-2px);
        background-color: $rl-app-blue-700;
        color: $rl-app-brown-200;
      }
    }
  }
}
</style>
