<script lang="ts" setup>
import { onBeforeUnmount, watch } from 'vue'
import { useSidebar } from '~/composables/useSidebar'
import { useTheme } from '~/composables/useTheme'

const isSidebarVisible = useSidebar()
const { theme, toggleTheme } = useTheme()

function toggleSidebar() {
  isSidebarVisible.value = !isSidebarVisible.value
}

function closeSidebar() {
  isSidebarVisible.value = false
}

watch(
  () => isSidebarVisible.value,
  (isOpen) => {
    if (!import.meta.client) return
    if (isOpen) {
      document.body.classList.add('modal-open')
    } else {
      document.body.classList.remove('modal-open')
    }
  }
)

onBeforeUnmount(() => {
  if (import.meta.client) {
    document.body.classList.remove('modal-open')
  }
})
</script>

<template>
  <header :class="{ 'show-menu': isSidebarVisible }">
    <nav aria-label="Navegação principal">
      <div class="mobile-nav">
        <button
          type="button"
          class="menu-mobile"
          :aria-expanded="isSidebarVisible"
          aria-label="Abrir ou fechar menu de navegação"
          @click="toggleSidebar"
        >
          <span class="material-icons">{{ isSidebarVisible ? 'close' : 'menu' }}</span>
        </button>
        <nuxt-link to="/" class="homepage-logo" aria-label="Página inicial - Rafael Leonan" @click="closeSidebar">
          <div class="vertical-left"></div>
          <div class="vertical-right"></div>
          <div class="triangle-up"></div>
          <div class="l-vertical-left"></div>
          <div class="l-horizontal-bottom"></div>
        </nuxt-link>
        <button
          type="button"
          class="switch-theme"
          :class="{ light: theme === 'light' }"
          :aria-label="theme === 'light' ? 'Ativar tema escuro' : 'Ativar tema claro'"
          @click="toggleTheme"
        >
          <span class="material-icons">{{ theme === 'light' ? 'dark_mode' : 'light_mode' }}</span>
        </button>
      </div>
      <nuxt-link to="/" class="homepage-logo" aria-label="Página inicial - Rafael Leonan" @click="closeSidebar">
        <div class="vertical-left"></div>
        <div class="vertical-right"></div>
        <div class="triangle-up"></div>
        <div class="l-vertical-left"></div>
        <div class="l-horizontal-bottom"></div>
      </nuxt-link>
      <div class="nav-links">
        <nuxt-link to="/resume" @click="closeSidebar">
          <span class="material-icons" aria-hidden="true">wysiwyg</span>
          <span>Resumo</span>
        </nuxt-link>
        <nuxt-link to="/certifications" @click="closeSidebar">
          <span class="material-icons" aria-hidden="true">card_membership</span>
          <span>Certificações</span>
        </nuxt-link>
        <nuxt-link to="/projects" @click="closeSidebar">
          <span class="material-icons" aria-hidden="true">code</span>
          <span>Projetos</span>
        </nuxt-link>
        <nuxt-link to="/about" @click="closeSidebar">
          <span class="material-icons" aria-hidden="true">folder_shared</span>
          <span>Sobre mim</span>
        </nuxt-link>
      </div>
      <button
        type="button"
        class="switch-theme"
        :class="{ light: theme === 'light' }"
        :aria-label="theme === 'light' ? 'Ativar tema escuro' : 'Ativar tema claro'"
        @click="toggleTheme"
      >
        <span class="material-icons">{{ theme === 'light' ? 'dark_mode' : 'light_mode' }}</span>
      </button>
    </nav>
    <div class="click-to-close-menu-mobile" @click="closeSidebar"></div>
  </header>
</template>

<style scoped lang="scss">
@use "assets/style/variables" as *;

header {
  position: relative;
  z-index: 10;
  padding: 20px 25px;
  background-color: transparent;
  width: 100%;

  nav {
    position: relative;
    background: var(--bg-solid-blue-2);
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 18px;
    border-radius: $rl-app-desktop-br-lg;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.14);
    border: 1px solid rgba(255, 255, 255, 0.06);

    .mobile-nav {
      display: none;
    }

    .homepage-logo {
      position: relative;
      display: block;
      width: 45px;
      height: 50px;
      flex-shrink: 0;

      .triangle-up {
        transition: all 300ms ease-in-out;
        position: absolute;
        width: 0;
        height: 0;
        left: 22px;
        top: 32px;
        border-left: 8px solid transparent;
        border-right: 10px solid transparent;
        border-bottom: 13px solid $rl-app-blue-50;
        z-index: 99;
      }

      .vertical-left {
        transition: all 300ms ease-in-out;
        position: absolute;
        height: 20px;
        width: 30px;
        bottom: 5px;
        left: 0;
        background-color: $rl-app-blue-50;
        border-radius: 0 0 1px 1px;
      }

      .vertical-right {
        transition: all 300ms ease-in-out;
        position: absolute;
        height: 28px;
        width: 40px;
        top: 5px;
        left: 0;
        bottom: 5px;
        background-color: $rl-app-blue-50;
        border-radius: 1px 20px 20px 1px;
      }

      .l-vertical-left {
        transition: all 300ms ease-in-out;
        position: absolute;
        width: 6px;
        top: 5px;
        left: 0;
        bottom: 5px;
        background-color: $rl-app-blue-100;
      }

      .l-horizontal-bottom {
        transition: all 300ms ease-in-out;
        position: absolute;
        left: 0;
        bottom: 5px;
        height: 6px;
        width: 20px;
        background-color: $rl-app-blue-100;
      }

      &:hover {
        .triangle-up {
          border-bottom-color: $rl-app-blue-100;
        }

        .vertical-left,
        .vertical-right {
          background-color: $rl-app-blue-100;
        }

        .l-vertical-left {
          width: 13px;
          background-color: $rl-app-blue-300;
        }

        .l-horizontal-bottom {
          height: 13px;
          background-color: $rl-app-blue-300;
        }
      }

      &.router-link-exact-active {
        .triangle-up {
          border-bottom-color: $rl-app-brown-500;
        }

        .vertical-left,
        .vertical-right {
          background-color: $rl-app-brown-500;
        }

        .l-vertical-left,
        .l-horizontal-bottom {
          background-color: $rl-app-brown-700;
        }
      }
    }

    .nav-links {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      gap: 14px;

      a {
        position: relative;
        display: flex;
        justify-content: center;
        align-items: center;
        color: $rl-app-blue-50;
        font-size: clamp(12px, 0.85vw + 0.25rem, 15px);
        font-weight: 500;
        letter-spacing: 0.04em;
        height: 42px;
        text-decoration: none;
        text-transform: uppercase;
        border: none;
        padding: 6px 14px;
        border-radius: 8px;
        background-color: transparent;
        transition: color 220ms ease, text-shadow 240ms ease, background-color 220ms ease;
        gap: 6px;

        /* Luz difusa suave emanando abaixo do texto (sem borda/linha dura) */
        &::after {
          content: "";
          position: absolute;
          left: 50%;
          bottom: -2px;
          width: 82%;
          height: 16px;
          border-radius: 50%;
          background: radial-gradient(
            ellipse at center,
            currentColor 0%,
            rgba(200, 173, 140, 0.28) 42%,
            transparent 76%
          );
          transform: translateX(-50%) scale(0.75);
          opacity: 0;
          filter: blur(6px);
          transition: opacity 280ms ease, transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
          pointer-events: none;
        }

        .material-icons {
          font-size: 18px;
        }

        &:hover,
        &:focus-visible {
          color: $rl-app-brown-300;
          background-color: rgba(255, 255, 255, 0.03);

          &::after {
            opacity: 0.32;
            transform: translateX(-50%) scale(0.95);
          }
        }

        &.router-link-active {
          color: $rl-app-brown-400;
          font-weight: 600;
          text-shadow: 0 0 14px rgba(200, 173, 140, 0.38);

          &::after {
            opacity: 0.56;
            transform: translateX(-50%) scale(1.08);
          }
        }
      }
    }

    .switch-theme {
      width: 48px;
      height: 26px;
      position: relative;
      border-radius: 20px;
      cursor: pointer;
      padding: 2px;
      display: flex;
      align-items: center;
      border: 1px solid $rl-app-blue-100;
      background-color: var(--bg-solid-blue-2);
      transition: border-color 250ms ease, background-color 250ms ease;
      justify-content: flex-start;
      flex-shrink: 0;

      &:hover {
        border-color: $rl-app-brown-500;
      }

      .material-icons {
        border-radius: 50%;
        background-color: $rl-app-blue-50;
        color: var(--bg-solid-blue-2);
        border: 1px solid $rl-app-blue-50;
        font-size: 14px;
        height: 20px;
        width: 20px;
        display: flex;
        justify-content: center;
        align-items: center;
        transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
        transform: translateX(0);
      }

      &.light .material-icons {
        transform: translateX(0);
      }

      &:not(.light) .material-icons {
        transform: translateX(22px);
      }
    }
  }

  .click-to-close-menu-mobile {
    display: none;
  }
}

@media (max-width: 600px) {
  header {
    padding: 12px;
    z-index: 999;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;

    nav {
      position: relative;
      transition: all 200ms ease-in-out;
      flex-direction: column;
      padding: 0;

      > .homepage-logo,
      > .switch-theme {
        display: none;
      }

      .mobile-nav {
        display: flex;
        justify-content: space-between;
        align-items: center;
        width: 100%;
        height: 100%;
        padding: 10px 14px;

        .menu-mobile {
          background: transparent;
          border: none;
          display: inline-flex;
          justify-content: center;
          align-items: center;
          cursor: pointer;
          padding: 4px;

          .material-icons {
            color: $rl-app-blue-50;
          }
        }

        .homepage-logo,
        .switch-theme {
          display: flex;
        }
      }

      .nav-links {
        background: var(--bg-solid-blue-2);
        width: 100%;
        z-index: -1;
        flex-direction: column;
        max-height: 0;
        border-radius: 0 0 $rl-app-desktop-br-lg $rl-app-desktop-br-lg;
        transition: max-height 300ms ease-in-out;
        overflow: hidden;
        padding: 0;
        gap: 0;

        a {
          justify-content: flex-start;
          width: 100%;
          padding: 14px 16px;
          height: auto;
          opacity: 0;
          border-radius: 0;
          transition: opacity 220ms ease-in-out, background-color 200ms ease;

          &::after {
            left: 16px;
            bottom: 2px;
            width: 96px;
            height: 14px;
            transform: scale(0.8);
            transform-origin: left center;
          }

          &:hover::after,
          &:focus-visible::after {
            opacity: 0.3;
            transform: scale(0.95);
          }

          &:last-child {
            border-radius: 0 0 $rl-app-desktop-br-lg $rl-app-desktop-br-lg;
          }

          &.router-link-active {
            color: $rl-app-brown-400;
            background-color: rgba(200, 173, 140, 0.07);
            text-shadow: 0 0 14px rgba(200, 173, 140, 0.35);

            &::after {
              opacity: 0.52;
              transform: scale(1.05);
            }
          }
        }
      }
    }

    &.show-menu {
      nav {
        z-index: 999;

        .nav-links {
          z-index: 9;
          max-height: 260px;

          a {
            opacity: 1;
          }
        }
      }

      .click-to-close-menu-mobile {
        display: block;
        position: fixed;
        inset: 0;
        background-color: rgba(0, 0, 0, 0.35);
      }
    }
  }
}

@media (min-width: 601px) and (max-width: 750px) {
  header {
    padding: 12px;
    z-index: 999;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;

    nav {
      .nav-links {
        gap: 10px;

        a {
          gap: 4px;
          flex-direction: column;
          padding: 4px 6px;
          height: auto;
          font-size: 11px;
        }
      }
    }
  }
}
</style>
