<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

interface Props {
  size?: number | string
  surface?: 'auto' | 'dark'
  interactive?: boolean
  muted?: boolean
  decorative?: boolean
  label?: string
}

const props = withDefaults(defineProps<Props>(), {
  size: 42,
  surface: 'auto',
  interactive: false,
  muted: false,
  decorative: true,
  label: undefined,
})

const { t } = useI18n()

const resolvedLabel = computed(() => props.label || t('common.brandLogoLabel'))

const normalizedSize = computed(() =>
  typeof props.size === 'number' ? `${props.size}px` : props.size
)
</script>

<template>
  <svg
    class="brand-logo"
    :class="[
      `brand-logo--surface-${surface}`,
      {
        'brand-logo--interactive': interactive,
        'brand-logo--muted': muted,
      },
    ]"
    :style="{ '--brand-logo-size': normalizedSize }"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="430 410 1190 1240"
    :aria-hidden="decorative ? 'true' : undefined"
    :role="decorative ? undefined : 'img'"
    :aria-label="decorative ? undefined : resolvedLabel"
    focusable="false"
  >
    <g class="brand-logo__group-r">
      <path
        class="brand-logo__r"
        d="M1304,1263c17.07,30.52,39.1,59.71,58.55,88.85c40.13,60.13,80.67,119.99,120.99,179.99c4.95,7.38,36.46,51.26,36.46,56.16c-57.41,.56-114.83,.72-172.24,1.18c-10.98,.09-40.56,3.53-48.95-.88c-5.31-2.8-52.35-77.08-59.83-88.32c-73.94-111.03-149.04-221.33-222.38-332.76c-4.67-7.1-25.6-33.73-25.6-40.22c76.74-.35,162.8,9.82,232.75-26.56c166.42-86.56,174.68-326.74,7.04-416.81c-66.28-35.61-136.36-30.17-208.91-30.31c-76.63-.15-153.25-.24-229.88-.32c0-60.33,0-120.67,0-181c80.35-.15,160.69-.31,241.04-.37c89.6-.07,163.24-4.14,247.22,33.09c268.85,119.19,346.5,463.09,136.94,676.45c-32.95,33.54-72,59.57-113.2,81.83Z"
      />
    </g>
    <g class="brand-logo__group-l">
      <path
        class="brand-logo__l"
        d="M512,1588c0-372,0-744,0-1116c61,0,122,0,183,0c0,311.33,0,622.67,0,934c92,0,184,0,276,0c25.67,0,51.33,0,77,0c6.03,0,18.72-1.7,24,0c.36,.12,62.85,94.34,71.04,106.41c6.73,9.93,49.96,69.25,49.96,75.59c-227,0-454,0-681,0Z"
      />
    </g>
  </svg>
</template>

<style lang="scss">
@use "assets/style/variables" as *;

.brand-logo {
  display: block;
  width: var(--brand-logo-size, 42px);
  height: var(--brand-logo-size, 42px);
  flex-shrink: 0;
  overflow: visible;
  transition: filter 260ms ease;

  /* Superfície adaptável ao tema da página (light/dark, ex.: SplashScreen) */
  &--surface-auto {
    --brand-logo-r: var(--color-solid-brown-3);
    --brand-logo-r-hover: var(--color-solid-brown-3);
    --brand-logo-l: var(--color-solid-blue-1);
    --brand-logo-l-hover: var(--color-solid-brown-1);
    --brand-logo-l-stroke: var(--color-solid-brown-1);
  }

  /* Superfície escura fixa (Header e Footer com var(--bg-solid-blue-2)) */
  &--surface-dark {
    --brand-logo-r: var(--color-solid-blue-3);
    --brand-logo-r-hover: var(--color-solid-blue-3);
    --brand-logo-l: var(--bg-solid-brown-2);
    --brand-logo-l-hover: var(--bg-solid-brown-1);
    --brand-logo-l-stroke: var(--bg-solid-brown-2);
  }

  /* Estado neutro/inativo no menu (outras páginas): branco/cinza-claro conforme tema */
  &--muted {
    --brand-logo-r: #{$rl-app-blue-50};
    --brand-logo-l: #{$rl-app-blue-100};
    --brand-logo-r-hover: #{$rl-app-brown-300};
    --brand-logo-l-hover: #{$rl-app-brown-500};
    --brand-logo-l-stroke: #{$rl-app-brown-400};
  }

  &__r {
    fill: var(--brand-logo-r);
    transition: fill 260ms ease;
  }

  &__l {
    fill: var(--brand-logo-l);
    stroke: transparent;
    stroke-width: 0;
    stroke-linejoin: miter;
    stroke-miterlimit: 4;
    paint-order: stroke fill;
    transform: scale(1);
    transform-box: fill-box;
    transform-origin: 34% 66%;
    transition:
      fill 260ms ease,
      stroke 260ms ease,
      stroke-width 280ms cubic-bezier(0.22, 1, 0.36, 1),
      transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
  }
}

[data-theme='dark'] .brand-logo--surface-auto {
  --brand-logo-r: var(--color-solid-brown-3);
  --brand-logo-r-hover: var(--color-solid-brown-3);
  --brand-logo-l: var(--color-solid-brown-1);
  --brand-logo-l-hover: var(--color-solid-blue-1);
  --brand-logo-l-stroke: var(--color-solid-brown-3);
}

[data-theme='dark'] .brand-logo--surface-dark {
  --brand-logo-r: var(--color-solid-brown-3);
  --brand-logo-r-hover: var(--color-solid-brown-3);
  --brand-logo-l: var(--color-solid-blue-1);
  --brand-logo-l-hover: var(--color-solid-brown-1);
  --brand-logo-l-stroke: var(--color-solid-brown-3);
}

/* Estado neutro no tema escuro: cinza-claro suave em outras páginas */
[data-theme='dark'] .brand-logo--muted {
  --brand-logo-r: var(--color-solid-blue-3);
  --brand-logo-l: #{$rl-app-blue-200};
  --brand-logo-r-hover: #{$rl-app-brown-300};
  --brand-logo-l-hover: var(--color-solid-brown-3);
  --brand-logo-l-stroke: #{$rl-app-brown-400};
}

/* Na página principal (.router-link-exact-active): cor em destaque da marca */
.router-link-exact-active .brand-logo--muted {
  --brand-logo-r: var(--bg-solid-brown-2);
  --brand-logo-l: var(--bg-solid-brown-1);
  --brand-logo-r-hover: var(--bg-solid-brown-2);
  --brand-logo-l-hover: #{$rl-app-brown-50};
  --brand-logo-l-stroke: var(--bg-solid-brown-2);
  filter: drop-shadow(0 0 8px rgba(200, 173, 140, 0.28));
}

[data-theme='dark'] .router-link-exact-active .brand-logo--muted {
  --brand-logo-r: var(--color-solid-brown-3);
  --brand-logo-l: var(--color-solid-brown-1);
  --brand-logo-r-hover: var(--color-solid-brown-3);
  --brand-logo-l-hover: #{$rl-app-brown-50};
  --brand-logo-l-stroke: var(--color-solid-brown-3);
  filter: drop-shadow(0 0 10px rgba(200, 173, 140, 0.34));
}

/* Hover / focus-visible: destaca a cor em estado neutro e engrossa suavemente apenas o L, mantendo o R estável */
.brand-logo--interactive:hover .brand-logo__r,
.brand-logo--interactive:focus-visible .brand-logo__r,
a:hover .brand-logo--interactive .brand-logo__r,
a:focus-visible .brand-logo--interactive .brand-logo__r,
button:hover .brand-logo--interactive .brand-logo__r,
button:focus-visible .brand-logo--interactive .brand-logo__r {
  fill: var(--brand-logo-r-hover);
}

.brand-logo--interactive:hover .brand-logo__l,
.brand-logo--interactive:focus-visible .brand-logo__l,
a:hover .brand-logo--interactive .brand-logo__l,
a:focus-visible .brand-logo--interactive .brand-logo__l,
button:hover .brand-logo--interactive .brand-logo__l,
button:focus-visible .brand-logo--interactive .brand-logo__l {
  fill: var(--brand-logo-l-hover);
  stroke: var(--brand-logo-l-stroke);
  stroke-width: 34;
  transform: scale(1.024);
}

@media (prefers-reduced-motion: reduce) {
  .brand-logo,
  .brand-logo__r,
  .brand-logo__l {
    transition: none;
  }

  .brand-logo--interactive:hover .brand-logo__l,
  .brand-logo--interactive:focus-visible .brand-logo__l,
  a:hover .brand-logo--interactive .brand-logo__l,
  a:focus-visible .brand-logo--interactive .brand-logo__l,
  button:hover .brand-logo--interactive .brand-logo__l,
  button:focus-visible .brand-logo--interactive .brand-logo__l {
    transform: none;
  }
}
</style>
