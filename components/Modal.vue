<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, watch } from 'vue'
import { useI18n } from '~/composables/useI18n'
import { useModal } from '~/composables/useModal'

const { t } = useI18n()

const props = defineProps<{
  id: string
  hiddenFooter?: boolean
  hiddenHeader?: boolean
  noCloseModalClickBackdrop?: boolean
  title?: string
  size?: 'sm' | 'lg' | string
  onConfirm?: () => void
  onCancel?: () => void
}>()

const { activeModalId, closeModal } = useModal()

const isVisible = computed(() => activeModalId.value === props.id)

function handleCancel() {
  closeModal()
  props.onCancel?.()
}

function handleConfirm() {
  closeModal()
  props.onConfirm?.()
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && isVisible.value) {
    handleCancel()
  }
}

watch(isVisible, (isOpen) => {
  if (!import.meta.client) return
  if (isOpen) {
    document.body.classList.add('modal-open')
  } else {
    document.body.classList.remove('modal-open')
  }
})

onMounted(() => {
  if (import.meta.client) {
    window.addEventListener('keydown', handleKeydown)
  }
})

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener('keydown', handleKeydown)
    if (isVisible.value) {
      document.body.classList.remove('modal-open')
    }
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="isVisible"
        class="modal-backdrop"
        role="dialog"
        aria-modal="true"
        :aria-label="title || t('common.modalFallback')"
        @click.self="noCloseModalClickBackdrop ? null : handleCancel()"
      >
        <div
          class="modal-container"
          :class="{ 'modal-sm': size === 'sm', 'modal-lg': size === 'lg' }"
        >
          <header v-if="!hiddenHeader" class="modal-header mb-2">
            <div class="d-flex d-flex--align-center d-flex--justify-between w-100">
              <h2 v-if="title">{{ title }}</h2>
              <slot v-else name="header"></slot>
              <button
                type="button"
                class="modal-close-btn"
                :aria-label="t('common.closeModal')"
                @click="handleCancel"
              >
                <span class="material-icons">close</span>
              </button>
            </div>
          </header>

          <section class="modal-body">
            <slot></slot>
          </section>

          <footer v-if="!hiddenFooter" class="modal-footer">
            <slot name="footer">
              <button type="button" class="btn-cancel" @click="handleCancel">{{ t('common.cancel') }}</button>
              <button type="button" class="btn-confirm" @click="handleConfirm">{{ t('common.confirm') }}</button>
            </slot>
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="scss">
@use "@/assets/style/variables" as *;

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.65);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
  backdrop-filter: blur(4px);
  overflow: hidden;

  .modal-container {
    background: var(--bg-solid-blue-1);
    color: var(--color-solid-blue-1);
    border: 1px solid var(--br-solid-blue-1);
    border-radius: 10px;
    max-width: 900px;
    max-height: 90vh;
    width: 90%;
    padding: 1.5rem;
    box-shadow: 0 18px 48px rgba(0, 0, 0, 0.35);
    overflow-y: auto;

    .modal-header {
      border-bottom: 1px solid var(--br-solid-header-page);
      padding-bottom: 0.75rem;
      margin-bottom: 1rem;

      h2 {
        margin: 0;
        font-family: "Montserrat", sans-serif;
        font-size: $rl-app-desktop-fs-xl;
      }

      .modal-close-btn {
        background: transparent;
        border: 1px solid transparent;
        color: var(--color-solid-blue-1);
        cursor: pointer;
        border-radius: 6px;
        width: 34px;
        height: 34px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: background-color 200ms ease, border-color 200ms ease;

        &:hover,
        &:focus-visible {
          background-color: var(--bg-opacity-1);
          border-color: var(--br-solid-brown);
          outline: none;
        }
      }
    }

    .modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      margin-top: 1.5rem;

      button {
        padding: 0.6rem 1.2rem;
        border: none;
        cursor: pointer;
        border-radius: 6px;
        font-weight: 600;
        transition: filter 0.2s, transform 0.2s;

        &:hover {
          filter: brightness(1.08);
          transform: translateY(-1px);
        }

        &.btn-cancel {
          background: #444;
          color: #fff;
        }

        &.btn-confirm {
          background: $rl-app-brown-500;
          color: $rl-app-blue-900;
        }
      }
    }

    &.modal-sm {
      width: 460px;
    }

    &.modal-lg {
      width: 900px;
    }
  }
}

@media (max-width: 600px) {
  .modal-backdrop .modal-container {
    width: 95%;
    padding: 1rem;
  }
}
</style>
