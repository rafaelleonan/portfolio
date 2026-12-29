<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from '~/composables/useI18n'
import { DEFAULT_LOCALE, LOCALE_META, normalizeLocale, type Locale } from '~/types/i18n'

withDefaults(
  defineProps<{
    variant?: 'header' | 'footer'
  }>(),
  {
    variant: 'header',
  }
)

const { locale, availableLocales, setLocale, hydrateLocale, t } = useI18n()

const activeLocale = computed<Locale>(() => normalizeLocale(locale.value) ?? DEFAULT_LOCALE)
const activeMeta = computed(() => LOCALE_META[activeLocale.value])

const isDropdownOpen = ref(false)
const dropdownRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLButtonElement | null>(null)
const segmentedRef = ref<HTMLElement | null>(null)

const syncVisualIndicators = async () => {
  if (!import.meta.client) return
  await nextTick()

  const current = activeLocale.value
  if (segmentedRef.value) {
    const buttons = segmentedRef.value.querySelectorAll<HTMLButtonElement>('[data-locale]')
    buttons.forEach((btn) => {
      const isCurrent = btn.dataset.locale === current
      btn.classList.toggle('is-active', isCurrent)
      btn.setAttribute('aria-pressed', String(isCurrent))
    })
  }
}

watch(
  activeLocale,
  () => {
    isDropdownOpen.value = false
    void syncVisualIndicators()
  },
  { flush: 'post' }
)

const handleSelect = (code: Locale) => {
  setLocale(code, { persist: true })
  isDropdownOpen.value = false
}

const toggleDropdown = () => {
  isDropdownOpen.value = !isDropdownOpen.value
}

const closeDropdown = (returnFocus = false) => {
  isDropdownOpen.value = false
  if (returnFocus) {
    triggerRef.value?.focus()
  }
}

const handleTriggerKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && isDropdownOpen.value) {
    event.preventDefault()
    closeDropdown(true)
  } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    const list = availableLocales.value
    const currentIdx = list.findIndex((item) => item.code === activeLocale.value)
    const step = event.key === 'ArrowDown' ? 1 : -1
    const nextIdx = (currentIdx + step + list.length) % list.length
    const nextItem = list[nextIdx]
    if (nextItem) {
      setLocale(nextItem.code, { persist: true })
    }
  }
}

const handleMenuKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    event.preventDefault()
    closeDropdown(true)
  }
}

const handleClickOutside = (event: MouseEvent) => {
  if (!isDropdownOpen.value) return
  const target = event.target as Node | null
  if (dropdownRef.value && target && !dropdownRef.value.contains(target)) {
    isDropdownOpen.value = false
  }
}

onMounted(async () => {
  if (import.meta.client) {
    document.addEventListener('click', handleClickOutside)
    hydrateLocale()
    await syncVisualIndicators()
  }
})

onBeforeUnmount(() => {
  if (import.meta.client) {
    document.removeEventListener('click', handleClickOutside)
  }
})
</script>

<template>
  <div class="lang-switcher-root" :class="`lang-switcher-root--${variant}`">
    <!-- Desktop (header) & Footer: modo segmentado / inline preservado -->
    <div
      ref="segmentedRef"
      class="lang-switcher"
      :class="`lang-switcher--${variant}`"
      role="group"
      :aria-label="t('common.languageSelectorAria')"
    >
      <template v-for="(item, idx) in availableLocales" :key="item.code">
        <span
          v-if="variant === 'footer' && idx > 0"
          class="lang-switcher__sep"
          aria-hidden="true"
        >
          •
        </span>
        <button
          type="button"
          class="lang-switcher__btn"
          :class="{ 'is-active': activeLocale === item.code }"
          :data-locale="item.code"
          :aria-pressed="activeLocale === item.code"
          :title="item.nativeLabel"
          @click="handleSelect(item.code)"
        >
          {{ variant === 'footer' ? item.nativeLabel : item.shortLabel }}
        </button>
      </template>
    </div>

    <!-- Mobile / Tablet compact dropdown (somente no header <= 750px) -->
    <div
      v-if="variant === 'header'"
      ref="dropdownRef"
      class="lang-dropdown"
    >
      <button
        ref="triggerRef"
        type="button"
        class="lang-dropdown__trigger"
        :class="{ 'is-open': isDropdownOpen }"
        :data-locale="activeLocale"
        aria-haspopup="listbox"
        :aria-expanded="isDropdownOpen"
        :aria-label="`${t('common.languageSelectorAria')}: ${activeMeta.nativeLabel}`"
        @click.stop="toggleDropdown"
        @keydown="handleTriggerKeydown"
      >
        <span class="lang-dropdown__code">{{ activeMeta.shortLabel }}</span>
        <span class="material-icons lang-dropdown__arrow" aria-hidden="true">expand_more</span>
      </button>

      <Transition name="lang-pop">
        <ul
          v-if="isDropdownOpen"
          class="lang-dropdown__menu"
          role="listbox"
          :aria-label="t('common.languageSelectorAria')"
          @keydown="handleMenuKeydown"
        >
          <li
            v-for="item in availableLocales"
            :key="item.code"
            role="presentation"
          >
            <button
              type="button"
              role="option"
              class="lang-dropdown__option"
              :class="{ 'is-selected': activeLocale === item.code }"
              :data-locale="item.code"
              :aria-selected="activeLocale === item.code"
              @click="handleSelect(item.code)"
            >
              <span class="lang-dropdown__option-code">{{ item.shortLabel }}</span>
              <span class="lang-dropdown__option-label">{{ item.nativeLabel }}</span>
              <span
                v-if="activeLocale === item.code"
                class="material-icons lang-dropdown__check"
                aria-hidden="true"
              >
                check
              </span>
            </button>
          </li>
        </ul>
      </Transition>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "assets/style/variables" as *;

.lang-switcher-root {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
}

.lang-switcher {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;

  &--header {
    gap: 2px;
    padding: 2px;
    border-radius: 999px;
    border: 1px solid rgba(200, 173, 140, 0.32);
    background-color: rgba(11, 17, 21, 0.28);

    .lang-switcher__btn {
      border: none;
      background: transparent;
      color: $rl-app-blue-100;
      font-family: "Fira Code", monospace;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.04em;
      line-height: 1;
      padding: 5px 7px;
      border-radius: 999px;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 200ms ease, color 200ms ease;

      &:hover,
      &:focus-visible {
        color: $rl-app-brown-200;
        background-color: rgba(255, 255, 255, 0.06);
      }

      &.is-active {
        background-color: $rl-app-brown-500;
        color: $rl-app-blue-900;
      }
    }
  }

  &--footer {
    gap: 8px;
    flex-wrap: wrap;
    justify-content: center;

    .lang-switcher__sep {
      color: rgba(232, 234, 235, 0.45);
      font-size: $rl-app-desktop-fs-xs;
    }

    .lang-switcher__btn {
      border: none;
      background: transparent;
      color: $rl-app-blue-100;
      font-size: $rl-app-desktop-fs-xs;
      font-weight: 500;
      padding: 2px 4px;
      cursor: pointer;
      white-space: nowrap;
      transition: color 200ms ease;

      &:hover,
      &:focus-visible {
        color: $rl-app-brown-200;
        text-decoration: underline;
      }

      &.is-active {
        color: $rl-app-brown-400;
        font-weight: 700;
      }
    }
  }
}

/* Dropdown compacto (oculto no desktop > 750px) */
.lang-dropdown {
  display: none;
  position: relative;
  flex-shrink: 0;

  &__trigger {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 2px;
    height: 24px;
    padding: 0 6px 0 8px;
    border-radius: 999px;
    border: 1px solid var(--br-solid-brown);
    background-color: rgba(11, 17, 21, 0.34);
    color: $rl-app-brown-200;
    font-family: "Fira Code", monospace;
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.04em;
    line-height: 1;
    cursor: pointer;
    white-space: nowrap;
    transition: border-color 200ms ease, background-color 200ms ease, color 200ms ease;

    &:hover,
    &:focus-visible,
    &.is-open {
      border-color: var(--bg-solid-brown-2);
      background-color: rgba(200, 173, 140, 0.16);
      color: $rl-app-brown-50;
    }

    &:focus-visible {
      outline: 2px solid var(--focus-ring);
      outline-offset: 2px;
    }
  }

  &__arrow {
    font-size: 15px;
    line-height: 1;
    transition: transform 200ms ease;

    .is-open & {
      transform: rotate(180deg);
    }
  }

  &__menu {
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    z-index: 1005;
    min-width: 132px;
    margin: 0;
    padding: 4px;
    list-style: none;
    border-radius: $rl-app-desktop-br-lg;
    background-color: var(--bg-solid-blue-2);
    border: 1px solid var(--br-solid-brown);
    box-shadow: 0 12px 28px rgba(0, 0, 0, 0.34);
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &__option {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 9px;
    border: none;
    border-radius: $rl-app-desktop-br-md;
    background: transparent;
    color: $rl-app-blue-50;
    font-size: 12px;
    font-weight: 500;
    text-align: left;
    cursor: pointer;
    white-space: nowrap;
    transition: background-color 180ms ease, color 180ms ease;

    &:hover,
    &:focus-visible {
      background-color: rgba(200, 173, 140, 0.14);
      color: $rl-app-brown-200;
      outline: none;
    }

    &.is-selected {
      background-color: var(--bg-solid-brown-2);
      color: var(--color-solid-brown-1);
      font-weight: 700;

      .lang-dropdown__option-code,
      .lang-dropdown__check {
        color: var(--color-solid-brown-1);
      }
    }
  }

  &__option-code {
    font-family: "Fira Code", monospace;
    font-size: 10.5px;
    font-weight: 700;
    color: $rl-app-brown-300;
    width: 18px;
    flex-shrink: 0;
  }

  &__option-label {
    flex: 1;
  }

  &__check {
    font-size: 15px;
    color: var(--color-solid-brown-1);
    flex-shrink: 0;
  }
}

.lang-pop-enter-active,
.lang-pop-leave-active {
  transition: opacity 160ms ease, transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
  transform-origin: top right;
}

.lang-pop-enter-from,
.lang-pop-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.96);
}

@media (max-width: 750px) {
  .lang-switcher--header {
    display: none;
  }

  .lang-dropdown {
    display: inline-flex;
  }
}
</style>
