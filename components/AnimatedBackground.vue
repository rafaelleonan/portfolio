<template>
  <div class="animated-bg" aria-hidden="true">
    <div class="animated-bg__grid"></div>
    <div class="animated-bg__orb animated-bg__orb--primary"></div>
    <div class="animated-bg__orb animated-bg__orb--secondary"></div>
    <div class="animated-bg__orb animated-bg__orb--accent"></div>
  </div>
</template>

<style scoped lang="scss">
@use "assets/style/variables" as *;

.animated-bg {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  contain: strict;

  &__grid {
    position: absolute;
    inset: 0;
    opacity: var(--bg-grid-opacity, 0.05);
    background-image:
      linear-gradient(to right, var(--br-solid-blue-1) 1px, transparent 1px),
      linear-gradient(to bottom, var(--br-solid-blue-1) 1px, transparent 1px);
    background-size: 64px 64px;
    mask-image: radial-gradient(ellipse 80% 70% at 50% 25%, #000 35%, transparent 100%);
    -webkit-mask-image: radial-gradient(ellipse 80% 70% at 50% 25%, #000 35%, transparent 100%);
  }

  &__orb {
    position: absolute;
    border-radius: 50%;
    will-change: transform, opacity;
    transform: translate3d(0, 0, 0);

    &--primary {
      width: min(56vw, 640px);
      height: min(56vw, 640px);
      top: -16%;
      left: -10%;
      background: radial-gradient(
        circle at center,
        rgba(200, 173, 140, 0.22) 0%,
        rgba(200, 173, 140, 0.06) 45%,
        transparent 72%
      );
      opacity: 0.75;
      animation: orbDriftPrimary 22s ease-in-out infinite alternate;
    }

    &--secondary {
      width: min(52vw, 600px);
      height: min(52vw, 600px);
      bottom: -18%;
      right: -12%;
      background: radial-gradient(
        circle at center,
        rgba(27, 41, 50, 0.28) 0%,
        rgba(27, 41, 50, 0.08) 48%,
        transparent 74%
      );
      opacity: 0.7;
      animation: orbDriftSecondary 26s ease-in-out infinite alternate;
    }

    &--accent {
      width: min(36vw, 420px);
      height: min(36vw, 420px);
      top: 38%;
      left: 52%;
      background: radial-gradient(
        circle at center,
        rgba(200, 173, 140, 0.14) 0%,
        transparent 68%
      );
      opacity: 0.55;
      animation: orbPulseAccent 18s ease-in-out infinite alternate;
    }
  }
}

@keyframes orbDriftPrimary {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
    opacity: 0.65;
  }
  100% {
    transform: translate3d(7vw, 6vh, 0) scale(1.08);
    opacity: 0.9;
  }
}

@keyframes orbDriftSecondary {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
    opacity: 0.6;
  }
  100% {
    transform: translate3d(-6vw, -5vh, 0) scale(1.1);
    opacity: 0.85;
  }
}

@keyframes orbPulseAccent {
  0% {
    transform: translate3d(0, 0, 0) scale(0.95);
    opacity: 0.4;
  }
  100% {
    transform: translate3d(-5vw, 4vh, 0) scale(1.08);
    opacity: 0.7;
  }
}

/* Economia de GPU/bateria no mobile */
@media (max-width: 768px) {
  .animated-bg {
    &__orb--primary {
      width: 320px;
      height: 320px;
      animation-duration: 30s;
    }

    &__orb--secondary {
      width: 280px;
      height: 280px;
      animation-duration: 34s;
    }

    &__orb--accent {
      display: none;
    }
  }
}

/* Respeita preferência do usuário por movimento reduzido */
@media (prefers-reduced-motion: reduce) {
  .animated-bg__orb {
    animation: none !important;
    will-change: auto;
  }
}
</style>
