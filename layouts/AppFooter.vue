<script lang="ts" setup>
import { useConsent } from '~/composables/useConsent'

const { visualizeConsent, toggleConsent } = useConsent()
const currentYear = new Date().getFullYear()
</script>

<template>
  <footer>
    <div class="footer">
      <div class="footer__brand">
        <nuxt-link
          to="/"
          class="footer__logo"
          aria-label="Página inicial - Rafael Leonan"
        >
          <BrandLogo :size="30" surface="dark" interactive />
        </nuxt-link>
        <span>© 2024 <span aria-hidden="true">•</span> {{ currentYear }} | Rafael Leonan</span>
        <span class="footer__domain">rafaelleonan.com.br</span>
      </div>
      <nav class="footer__nav" aria-label="Navegação do rodapé">
        <nuxt-link to="/projects">Projetos</nuxt-link>
        <span aria-hidden="true">•</span>
        <nuxt-link to="/certifications">Certificações</nuxt-link>
        <span aria-hidden="true">•</span>
        <nuxt-link to="/resume">Resumo</nuxt-link>
        <span aria-hidden="true">•</span>
        <nuxt-link to="/about">Sobre mim</nuxt-link>
      </nav>
      <div class="footer__links">
        <nuxt-link to="/privacy">Política de Privacidade</nuxt-link>
        <span aria-hidden="true">•</span>
        <nuxt-link to="/terms">Termos de Uso</nuxt-link>
        <span aria-hidden="true">•</span>
        <button
          type="button"
          class="footer__action"
          @click="toggleConsent(!visualizeConsent)"
        >
          Gerenciar Privacidade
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
