<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from '~/composables/useI18n'
import { useOptionsImage } from '~/composables/useOptionsImage'

const { t } = useI18n()

const MIN_SCALE = 1
const MAX_SCALE = 4
const ZOOM_STEP = 0.5
const DOUBLE_ZOOM_SCALE = 2.2

const {
  isOpen,
  items,
  currentIndex,
  currentItem,
  hasMultiple,
  closeModal,
  nextImage,
  prevImage,
} = useOptionsImage()

const dialogRef = ref<HTMLElement | null>(null)
const stageRef = ref<HTMLElement | null>(null)
const imageRef = ref<HTMLImageElement | null>(null)
const closeButtonRef = ref<HTMLButtonElement | null>(null)

const scale = ref(1)
const translateX = ref(0)
const translateY = ref(0)
const isDragging = ref(false)
const isPinching = ref(false)
const isImageLoading = ref(false)

let previousActiveElement: HTMLElement | null = null
let dragStartX = 0
let dragStartY = 0
let dragOriginX = 0
let dragOriginY = 0

// Pinch / Touch gestures
let pinchStartDistance = 0
let pinchStartScale = 1
let pinchStartMidX = 0
let pinchStartMidY = 0
let pinchOriginX = 0
let pinchOriginY = 0

let touchStartX = 0
let touchStartY = 0
let lastTapTime = 0
let lastTapX = 0
let lastTapY = 0

const zoomPercent = computed(() => `${Math.round(scale.value * 100)}%`)
const canZoomOut = computed(() => scale.value > MIN_SCALE + 0.01)
const canZoomIn = computed(() => scale.value < MAX_SCALE - 0.01)

const imageTransformStyle = computed(() => ({
  transform: `translate3d(${translateX.value}px, ${translateY.value}px, 0) scale(${scale.value})`,
}))

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function getPanBounds(targetScale: number = scale.value) {
  const stage = stageRef.value
  const img = imageRef.value
  if (!stage || !img || targetScale <= 1) {
    return { maxX: 0, maxY: 0 }
  }

  const stageRect = stage.getBoundingClientRect()
  const baseWidth = img.offsetWidth
  const baseHeight = img.offsetHeight

  const scaledWidth = baseWidth * targetScale
  const scaledHeight = baseHeight * targetScale

  const maxX = Math.max(0, (scaledWidth - stageRect.width) / 2)
  const maxY = Math.max(0, (scaledHeight - stageRect.height) / 2)

  return { maxX, maxY }
}

function clampTranslation(nextX: number, nextY: number, targetScale: number = scale.value) {
  const { maxX, maxY } = getPanBounds(targetScale)
  return {
    x: clamp(nextX, -maxX, maxX),
    y: clamp(nextY, -maxY, maxY),
  }
}

function applyZoom(targetScale: number, focalClientX?: number, focalClientY?: number) {
  const clampedScale = Number(clamp(targetScale, MIN_SCALE, MAX_SCALE).toFixed(3))

  if (clampedScale <= MIN_SCALE) {
    scale.value = MIN_SCALE
    translateX.value = 0
    translateY.value = 0
    return
  }

  const stage = stageRef.value
  if (stage && typeof focalClientX === 'number' && typeof focalClientY === 'number') {
    const rect = stage.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    const offsetX = focalClientX - centerX
    const offsetY = focalClientY - centerY

    const ratio = clampedScale / scale.value
    const nextX = offsetX - (offsetX - translateX.value) * ratio
    const nextY = offsetY - (offsetY - translateY.value) * ratio
    const clamped = clampTranslation(nextX, nextY, clampedScale)
    scale.value = clampedScale
    translateX.value = clamped.x
    translateY.value = clamped.y
    return
  }

  const clamped = clampTranslation(translateX.value, translateY.value, clampedScale)
  scale.value = clampedScale
  translateX.value = clamped.x
  translateY.value = clamped.y
}

function zoomIn() {
  applyZoom(scale.value + ZOOM_STEP)
}

function zoomOut() {
  applyZoom(scale.value - ZOOM_STEP)
}

function resetZoom() {
  scale.value = MIN_SCALE
  translateX.value = 0
  translateY.value = 0
}

function toggleDoubleZoom(clientX?: number, clientY?: number) {
  if (scale.value > MIN_SCALE + 0.05) {
    resetZoom()
  } else {
    applyZoom(DOUBLE_ZOOM_SCALE, clientX, clientY)
  }
}

function handleWheel(event: WheelEvent) {
  if (!isOpen.value) return
  event.preventDefault()
  const delta = event.deltaY < 0 ? 0.25 : -0.25
  applyZoom(scale.value + delta, event.clientX, event.clientY)
}

function handleDoubleClick(event: MouseEvent) {
  toggleDoubleZoom(event.clientX, event.clientY)
}

// Mouse pan
function handleMouseDown(event: MouseEvent) {
  if (event.button !== 0 || scale.value <= MIN_SCALE) return
  event.preventDefault()
  isDragging.value = true
  dragStartX = event.clientX
  dragStartY = event.clientY
  dragOriginX = translateX.value
  dragOriginY = translateY.value
}

function handleWindowMouseMove(event: MouseEvent) {
  if (!isDragging.value) return
  const dx = event.clientX - dragStartX
  const dy = event.clientY - dragStartY
  const clamped = clampTranslation(dragOriginX + dx, dragOriginY + dy)
  translateX.value = clamped.x
  translateY.value = clamped.y
}

function handleWindowMouseUp() {
  isDragging.value = false
}

// Touch: pinch-to-zoom, pan, double-tap e swipe na galeria
function getTouchDistance(t1: Touch, t2: Touch): number {
  return Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY)
}

function handleTouchStart(event: TouchEvent) {
  if (event.touches.length === 2) {
    const [t1, t2] = [event.touches[0], event.touches[1]]
    isPinching.value = true
    isDragging.value = false
    pinchStartDistance = getTouchDistance(t1, t2) || 1
    pinchStartScale = scale.value
    pinchStartMidX = (t1.clientX + t2.clientX) / 2
    pinchStartMidY = (t1.clientY + t2.clientY) / 2
    pinchOriginX = translateX.value
    pinchOriginY = translateY.value
    return
  }

  if (event.touches.length === 1) {
    const t = event.touches[0]
    touchStartX = t.clientX
    touchStartY = t.clientY

    if (scale.value > MIN_SCALE) {
      isDragging.value = true
      dragStartX = t.clientX
      dragStartY = t.clientY
      dragOriginX = translateX.value
      dragOriginY = translateY.value
    }
  }
}

function handleTouchMove(event: TouchEvent) {
  if (isPinching.value && event.touches.length === 2) {
    event.preventDefault()
    const [t1, t2] = [event.touches[0], event.touches[1]]
    const currentDist = getTouchDistance(t1, t2)
    const nextScale = clamp(
      pinchStartScale * (currentDist / pinchStartDistance),
      MIN_SCALE,
      MAX_SCALE
    )
    const midX = (t1.clientX + t2.clientX) / 2
    const midY = (t1.clientY + t2.clientY) / 2

    const stage = stageRef.value
    if (stage && nextScale > MIN_SCALE) {
      const rect = stage.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2
      const focalX = pinchStartMidX - centerX
      const focalY = pinchStartMidY - centerY
      const ratio = nextScale / pinchStartScale
      const panDx = midX - pinchStartMidX
      const panDy = midY - pinchStartMidY
      const nextX = focalX - (focalX - pinchOriginX) * ratio + panDx
      const nextY = focalY - (focalY - pinchOriginY) * ratio + panDy
      const clamped = clampTranslation(nextX, nextY, nextScale)
      scale.value = nextScale
      translateX.value = clamped.x
      translateY.value = clamped.y
    } else {
      resetZoom()
    }
    return
  }

  if (isDragging.value && event.touches.length === 1 && scale.value > MIN_SCALE) {
    event.preventDefault()
    const t = event.touches[0]
    const dx = t.clientX - dragStartX
    const dy = t.clientY - dragStartY
    const clamped = clampTranslation(dragOriginX + dx, dragOriginY + dy)
    translateX.value = clamped.x
    translateY.value = clamped.y
  }
}

function handleTouchEnd(event: TouchEvent) {
  if (isPinching.value) {
    if (event.touches.length < 2) {
      isPinching.value = false
    }
    return
  }

  const endedTouch = event.changedTouches[0]
  const wasDragging = isDragging.value
  isDragging.value = false

  if (!endedTouch) return

  const dx = endedTouch.clientX - touchStartX
  const dy = endedTouch.clientY - touchStartY
  const movedDist = Math.hypot(dx, dy)

  // Swipe horizontal para trocar imagem quando zoom = 1x
  if (
    !wasDragging &&
    scale.value <= MIN_SCALE &&
    hasMultiple.value &&
    Math.abs(dx) > 48 &&
    Math.abs(dx) > Math.abs(dy) * 1.25
  ) {
    if (dx < 0) nextImage()
    else prevImage()
    lastTapTime = 0
    return
  }

  // Duplo toque para ampliar/resetar
  if (movedDist < 12) {
    const now = Date.now()
    const distFromLastTap = Math.hypot(endedTouch.clientX - lastTapX, endedTouch.clientY - lastTapY)
    if (now - lastTapTime < 300 && distFromLastTap < 40) {
      toggleDoubleZoom(endedTouch.clientX, endedTouch.clientY)
      lastTapTime = 0
    } else {
      lastTapTime = now
      lastTapX = endedTouch.clientX
      lastTapY = endedTouch.clientY
    }
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (!isOpen.value) return

  switch (event.key) {
    case 'Escape':
      event.preventDefault()
      closeModal()
      break
    case 'ArrowLeft':
      if (hasMultiple.value) {
        event.preventDefault()
        prevImage()
      }
      break
    case 'ArrowRight':
      if (hasMultiple.value) {
        event.preventDefault()
        nextImage()
      }
      break
    case '+':
    case '=':
      event.preventDefault()
      zoomIn()
      break
    case '-':
    case '_':
      event.preventDefault()
      zoomOut()
      break
    case '0':
      event.preventDefault()
      resetZoom()
      break
    default:
      break
  }
}

function handleResize() {
  if (!isOpen.value) return
  const clamped = clampTranslation(translateX.value, translateY.value)
  translateX.value = clamped.x
  translateY.value = clamped.y
}

function onImageLoaded() {
  isImageLoading.value = false
}

watch(
  () => currentItem.value?.src,
  async () => {
    resetZoom()
    if (!import.meta.client || !isOpen.value) return
    isImageLoading.value = true
    await nextTick()
    if (imageRef.value?.complete && imageRef.value.naturalWidth > 0) {
      isImageLoading.value = false
    }
  }
)

watch(isOpen, async (open) => {
  if (!import.meta.client) return

  if (open) {
    previousActiveElement = document.activeElement as HTMLElement | null
    document.body.classList.add('modal-open')
    resetZoom()
    isImageLoading.value = true

    window.addEventListener('keydown', handleKeydown)
    window.addEventListener('mousemove', handleWindowMouseMove)
    window.addEventListener('mouseup', handleWindowMouseUp)
    window.addEventListener('resize', handleResize)

    await nextTick()
    if (imageRef.value?.complete && imageRef.value.naturalWidth > 0) {
      isImageLoading.value = false
    }
    closeButtonRef.value?.focus()
  } else {
    document.body.classList.remove('modal-open')
    window.removeEventListener('keydown', handleKeydown)
    window.removeEventListener('mousemove', handleWindowMouseMove)
    window.removeEventListener('mouseup', handleWindowMouseUp)
    window.removeEventListener('resize', handleResize)
    isDragging.value = false
    isPinching.value = false
    previousActiveElement?.focus()
    previousActiveElement = null
  }
})

onBeforeUnmount(() => {
  if (!import.meta.client) return
  document.body.classList.remove('modal-open')
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('mousemove', handleWindowMouseMove)
  window.removeEventListener('mouseup', handleWindowMouseUp)
  window.removeEventListener('resize', handleResize)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="lightbox-fade">
      <div
        v-if="isOpen && currentItem"
        ref="dialogRef"
        class="lightbox"
        role="dialog"
        aria-modal="true"
        :aria-label="currentItem.alt || t('lightbox.defaultAria')"
        @click.self="closeModal"
      >
        <!-- Barra superior fixa -->
        <header class="lightbox__toolbar">
          <div class="lightbox__meta">
            <span v-if="hasMultiple" class="lightbox__counter">
              {{ currentIndex + 1 }} / {{ items.length }}
            </span>
            <span class="lightbox__title">{{ currentItem.alt }}</span>
          </div>

          <div class="lightbox__controls" role="group" :aria-label="t('lightbox.zoomControlsAria')">
            <button
              type="button"
              class="lightbox__btn"
              :disabled="!canZoomOut"
              :aria-label="t('lightbox.zoomOut')"
              :title="t('lightbox.zoomOutTitle')"
              @click="zoomOut"
            >
              <span class="material-icons" aria-hidden="true">zoom_out</span>
            </button>

            <span class="lightbox__percent" aria-live="polite">{{ zoomPercent }}</span>

            <button
              type="button"
              class="lightbox__btn"
              :disabled="!canZoomIn"
              :aria-label="t('lightbox.zoomIn')"
              :title="t('lightbox.zoomInTitle')"
              @click="zoomIn"
            >
              <span class="material-icons" aria-hidden="true">zoom_in</span>
            </button>

            <button
              type="button"
              class="lightbox__btn lightbox__btn--reset"
              :disabled="!canZoomOut"
              :aria-label="t('lightbox.resetZoom')"
              :title="t('lightbox.resetZoomTitle')"
              @click="resetZoom"
            >
              1:1
            </button>

            <button
              ref="closeButtonRef"
              type="button"
              class="lightbox__btn lightbox__btn--close"
              :aria-label="t('lightbox.closeViewer')"
              :title="t('lightbox.closeTitle')"
              @click="closeModal"
            >
              <span class="material-icons" aria-hidden="true">close</span>
            </button>
          </div>
        </header>

        <!-- Palco principal -->
        <div
          ref="stageRef"
          class="lightbox__stage"
          :class="{
            'is-zoomed': scale > 1,
            'is-dragging': isDragging,
          }"
          @click.self="closeModal"
          @wheel="handleWheel"
          @mousedown="handleMouseDown"
          @dblclick="handleDoubleClick"
          @touchstart.passive="handleTouchStart"
          @touchmove="handleTouchMove"
          @touchend.passive="handleTouchEnd"
        >
          <div v-if="isImageLoading" class="lightbox__spinner" aria-hidden="true"></div>

          <button
            v-if="hasMultiple"
            type="button"
            class="lightbox__nav lightbox__nav--prev"
            :aria-label="t('lightbox.prevImage')"
            :title="t('lightbox.prevTitle')"
            @click.stop="prevImage"
          >
            <span class="material-icons" aria-hidden="true">chevron_left</span>
          </button>

          <img
            ref="imageRef"
            :key="currentItem.src"
            :src="currentItem.src"
            :alt="currentItem.alt"
            class="lightbox__image"
            :class="{
              'is-ready': !isImageLoading,
              'is-interacting': isDragging || isPinching,
            }"
            :style="imageTransformStyle"
            draggable="false"
            @load="onImageLoaded"
            @error="onImageLoaded"
          />

          <button
            v-if="hasMultiple"
            type="button"
            class="lightbox__nav lightbox__nav--next"
            :aria-label="t('lightbox.nextImage')"
            :title="t('lightbox.nextTitle')"
            @click.stop="nextImage"
          >
            <span class="material-icons" aria-hidden="true">chevron_right</span>
          </button>
        </div>

        <footer class="lightbox__hint">
          <span class="lightbox__hint-desktop">
            {{ t('lightbox.hintDesktop') }}
          </span>
          <span class="lightbox__hint-mobile">
            {{ t('lightbox.hintMobile') }}
          </span>
        </footer>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="scss">
@use "assets/style/variables" as *;

.lightbox-fade-enter-active,
.lightbox-fade-leave-active {
  transition: opacity 240ms ease;
}

.lightbox-fade-enter-from,
.lightbox-fade-leave-to {
  opacity: 0;
}

.lightbox {
  position: fixed;
  inset: 0;
  z-index: 10000;
  display: flex;
  flex-direction: column;
  background-color: rgba(8, 13, 18, 0.9);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: $rl-app-blue-50;
  padding-top: env(safe-area-inset-top, 0px);
  padding-bottom: env(safe-area-inset-bottom, 0px);
  user-select: none;

  &__toolbar {
    position: relative;
    z-index: 3;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 18px;
    background: linear-gradient(to bottom, rgba(11, 17, 21, 0.88), rgba(11, 17, 21, 0.45));
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }

  &__meta {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1;
  }

  &__counter {
    flex-shrink: 0;
    font-family: "Fira Code", monospace;
    font-size: 12px;
    font-weight: 600;
    padding: 4px 8px;
    border-radius: 999px;
    background-color: rgba(200, 173, 140, 0.16);
    color: $rl-app-brown-300;
    border: 1px solid rgba(200, 173, 140, 0.35);
  }

  &__title {
    font-size: 14px;
    font-weight: 500;
    color: $rl-app-blue-50;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__controls {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }

  &__percent {
    min-width: 52px;
    text-align: center;
    font-family: "Fira Code", monospace;
    font-size: 12px;
    font-weight: 600;
    color: $rl-app-brown-200;
  }

  &__btn {
    min-width: 40px;
    height: 40px;
    padding: 0 10px;
    border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background-color: rgba(27, 41, 50, 0.78);
    color: $rl-app-blue-50;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font-size: 12px;
    font-weight: 700;
    transition: background-color 180ms ease, border-color 180ms ease, transform 180ms ease;

    .material-icons {
      font-size: 20px;
    }

    &:hover:not(:disabled) {
      background-color: rgba(200, 173, 140, 0.22);
      border-color: $rl-app-brown-500;
      color: $rl-app-white;
    }

    &:disabled {
      opacity: 0.38;
      cursor: not-allowed;
    }

    &--reset {
      font-family: "Fira Code", monospace;
      letter-spacing: 0.02em;
    }

    &--close {
      background-color: rgba(200, 173, 140, 0.16);
      border-color: rgba(200, 173, 140, 0.45);
      color: $rl-app-brown-200;

      &:hover:not(:disabled) {
        background-color: $rl-app-brown-600;
        color: $rl-app-blue-900;
      }
    }
  }

  &__stage {
    position: relative;
    flex: 1;
    width: 100%;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px 64px;
    touch-action: none;
    cursor: zoom-in;

    &.is-zoomed {
      cursor: grab;
    }

    &.is-dragging {
      cursor: grabbing;
    }
  }

  &__spinner {
    position: absolute;
    width: 38px;
    height: 38px;
    border: 3px solid rgba(200, 173, 140, 0.25);
    border-top-color: $rl-app-brown-500;
    border-radius: 50%;
    animation: lightboxSpin 0.85s linear infinite;
    z-index: 1;
  }

  &__image {
    max-width: 100%;
    max-height: 100%;
    width: auto;
    height: auto;
    object-fit: contain;
    border-radius: 6px;
    box-shadow: 0 18px 48px rgba(0, 0, 0, 0.55);
    will-change: transform;
    opacity: 0;
    transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease;

    &.is-ready {
      opacity: 1;
    }

    &.is-interacting {
      transition: opacity 220ms ease;
    }
  }

  &__nav {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    z-index: 2;
    width: 46px;
    height: 46px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.18);
    background-color: rgba(11, 17, 21, 0.72);
    color: $rl-app-white;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background-color 180ms ease, border-color 180ms ease, transform 180ms ease;

    .material-icons {
      font-size: 28px;
    }

    &:hover {
      background-color: rgba(200, 173, 140, 0.28);
      border-color: $rl-app-brown-500;
      transform: translateY(-50%) scale(1.06);
    }

    &--prev {
      left: 16px;
    }

    &--next {
      right: 16px;
    }
  }

  &__hint {
    position: relative;
    z-index: 3;
    text-align: center;
    padding: 8px 16px 12px;
    font-size: 12px;
    color: $rl-app-blue-100;
    opacity: 0.8;

    &-mobile {
      display: none;
    }
  }
}

@keyframes lightboxSpin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 768px) {
  .lightbox {
    &__toolbar {
      flex-wrap: wrap;
      padding: 10px 12px;
      gap: 8px;
    }

    &__meta {
      flex: 1 1 100%;
      order: 2;
    }

    &__controls {
      width: 100%;
      justify-content: space-between;
      order: 1;
    }

    &__btn {
      min-width: 44px;
      height: 42px;
    }

    &__stage {
      padding: 12px 10px;
    }

    &__nav {
      width: 40px;
      height: 40px;

      &--prev {
        left: 8px;
      }

      &--next {
        right: 8px;
      }
    }

    &__hint {
      &-desktop {
        display: none;
      }

      &-mobile {
        display: inline;
      }
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .lightbox-fade-enter-active,
  .lightbox-fade-leave-active,
  .lightbox__image,
  .lightbox__spinner {
    transition: none !important;
    animation: none !important;
  }
}
</style>
