<script lang="ts" setup>
import { useConsent } from '~/composables/useConsent'
import { useI18n } from '~/composables/useI18n'

const { visualizeConsent, toggleConsent } = useConsent()
const { t } = useI18n()
const currentYear = new Date().getFullYear()
</script>

<template>
  <footer>
    <div class="footer">
      <div class="footer__brand">
        <nuxt-link
          to="/"
          class="footer__logo"
          :aria-label="t('common.homeAriaLabel')"
        >
          <BrandLogo :size="30" surface="dark" interactive />
        </nuxt-link>
        <span>© 2024 <span aria-hidden="true">•</span> {{ currentYear }} | Rafael Leonan</span>
        <span class="footer__domain">rafaelleonan.com.br</span>
      </div>
      <nav class="footer__nav" :aria-label="t('nav.footerAria')">
        <nuxt-link to="/projects">{{ t('nav.projects') }}</nuxt-link>
        <span aria-hidden="true">•</span>
        <nuxt-link to="/certifications">{{ t('nav.certifications') }}</nuxt-link>
        <span aria-hidden="true">•</span>
        <nuxt-link to="/resume">{{ t('nav.resume') }}</nuxt-link>
        <span aria-hidden="true">•</span>
        <nuxt-link to="/about">{{ t('nav.about') }}</nuxt-link>
      </nav>
      <LanguageSwitcher variant="footer" />
      <div class="footer__links">
        <nuxt-link to="/privacy">{{ t('nav.privacy') }}</nuxt-link>
        <span aria-hidden="true">•</span>
        <nuxt-link to="/terms">{{ t('nav.terms') }}</nuxt-link>
        <span aria-hidden="true">•</span>
        <button
          type="button"
          class="footer__action"
          @click="toggleConsent(!visualizeConsent)"
        >
          {{ t('nav.managePrivacy') }}
        </button>
      </div>
    </div>
  </footer>
</template>

<style lang="scss" scoped>
@use "assets/style/variables" as *;

footer {
  position: relative;
  z-index: 2;
  width: 100%;

  .footer {
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    align-items: center;
    gap: 14px;
    width: 100%;
    padding: 28px 16px;
    text-align: center;
    background-color: var(--bg-solid-blue-2);
    color: $rl-app-blue-50;
    font-size: $rl-app-desktop-fs-sm;
    border-top: 1px solid rgba(200, 173, 140, 0.2);

    &__brand {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      align-items: center;
      gap: 10px;
    }

    &__logo {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border-radius: 8px;
      transition: background-color 200ms ease;

      &:hover,
      &:focus-visible {
        background-color: rgba(255, 255, 255, 0.05);
      }

      &:focus-visible {
        outline: 2px solid var(--focus-ring);
        outline-offset: 2px;
      }
    }

    &__nav {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 10px;

      a {
        color: $rl-app-blue-50;
        font-size: $rl-app-desktop-fs-sm;
        font-weight: 500;
        padding: 2px 4px;
        text-decoration: none;
        transition: color 200ms ease;

        &:hover,
        &:focus-visible,
        &.router-link-active {
          color: $rl-app-brown-300;
        }
      }
    }

    &__domain {
      font-family: "Fira Code", monospace;
      font-size: $rl-app-desktop-fs-xs;
      color: $rl-app-brown-300;
      padding: 2px 8px;
      border-radius: 4px;
      background-color: rgba(255, 255, 255, 0.06);
    }

    &__links {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 12px;

      a,
      .footer__action {
        color: $rl-app-brown-300;
        font-size: $rl-app-desktop-fs-sm;
        background: transparent;
        border: none;
        padding: 2px 4px;
        cursor: pointer;
        transition: color 200ms ease;

        &:hover,
        &:focus-visible {
          color: $rl-app-brown-100;
          text-decoration: underline;
        }
      }
    }
  }
}
</style>
