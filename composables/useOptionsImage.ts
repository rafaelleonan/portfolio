import { computed } from 'vue'

export interface LightboxImageItem {
  src: string
  alt: string
  caption?: string
}

export const useOptionsImage = () => {
  const isOpen = useState<boolean>('lightbox_isOpen', () => false)
  const items = useState<LightboxImageItem[]>('lightbox_items', () => [])
  const currentIndex = useState<number>('lightbox_currentIndex', () => 0)

  const currentItem = computed<LightboxImageItem | null>(
    () => items.value[currentIndex.value] ?? null
  )

  const srcImage = computed(() => currentItem.value?.src ?? '')
  const altImage = computed(() => currentItem.value?.alt ?? '')
  const hasMultiple = computed(() => items.value.length > 1)

  function openImageModal(
    imageSrc: string,
    imageAlt: string,
    galleryItems?: LightboxImageItem[],
    startIndex?: number
  ) {
    if (galleryItems && galleryItems.length > 0) {
      items.value = galleryItems
      if (typeof startIndex === 'number' && startIndex >= 0 && startIndex < galleryItems.length) {
        currentIndex.value = startIndex
      } else {
        const foundIndex = galleryItems.findIndex((item) => item.src === imageSrc)
        currentIndex.value = foundIndex >= 0 ? foundIndex : 0
      }
    } else {
      items.value = [{ src: imageSrc, alt: imageAlt }]
      currentIndex.value = 0
    }

    isOpen.value = true
  }

  function closeImageModal() {
    isOpen.value = false
  }

  function nextImage() {
    if (items.value.length <= 1) return
    currentIndex.value = (currentIndex.value + 1) % items.value.length
  }

  function prevImage() {
    if (items.value.length <= 1) return
    currentIndex.value = (currentIndex.value - 1 + items.value.length) % items.value.length
  }

  function goToImage(index: number) {
    if (index < 0 || index >= items.value.length) return
    currentIndex.value = index
  }

  return {
    isOpen,
    items,
    currentIndex,
    currentItem,
    hasMultiple,
    srcImage,
    altImage,
    openModal: openImageModal,
    closeModal: closeImageModal,
    nextImage,
    prevImage,
    goToImage,
  }
}
