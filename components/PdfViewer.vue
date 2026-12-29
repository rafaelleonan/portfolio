<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useI18n } from '~/composables/useI18n'

const { t } = useI18n()

interface PdfDocumentProxy {
  getPage: (pageNumber: number) => Promise<{
    getViewport: (options: { scale: number }) => { width: number; height: number }
    render: (context: {
      canvasContext: CanvasRenderingContext2D
      viewport: { width: number; height: number }
    }) => { promise: Promise<void> }
  }>
}

interface PdfJsModule {
  getDocument: (src: string) => { promise: Promise<PdfDocumentProxy> }
}

const props = defineProps<{
  pdfPath: string
}>()

const pdfCanvas = ref<HTMLCanvasElement | null>(null)
const errorMessage = ref<string | null>(null)

const loadPdf = async () => {
  if (!import.meta.client || !props.pdfPath || !pdfCanvas.value) return

  const nuxtApp = useNuxtApp()
  const pdfjs = nuxtApp.$pdfjs as PdfJsModule | undefined
  if (!pdfjs) return

  errorMessage.value = null

  try {
    const pdf = await pdfjs.getDocument(props.pdfPath).promise
    const page = await pdf.getPage(1)
    const viewport = page.getViewport({ scale: 1.5 })
    const canvas = pdfCanvas.value
    const context = canvas.getContext('2d')
    if (!context) return

    canvas.height = viewport.height
    canvas.width = viewport.width
    await page.render({ canvasContext: context, viewport }).promise
  } catch {
    errorMessage.value = t('pdf.renderError')
  }
}

watch(() => props.pdfPath, loadPdf)
onMounted(loadPdf)
</script>

<template>
  <div class="pdf-viewer">
    <p v-if="errorMessage" class="pdf-viewer__error">{{ errorMessage }}</p>
    <canvas v-else ref="pdfCanvas"></canvas>
  </div>
</template>

<style scoped lang="scss">
.pdf-viewer {
  display: flex;
  justify-content: center;

  canvas {
    max-width: 100%;
    height: auto;
    border: 1px solid var(--br-solid-blue-1);
    border-radius: 6px;
  }

  &__error {
    font-size: 14px;
    opacity: 0.85;
  }
}
</style>
