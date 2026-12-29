<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from '~/composables/useI18n'
import { usePortfolioData } from '~/composables/usePortfolioData'
import { useNotifications } from '~/composables/useNotifications'
import { useOptionsImage } from '~/composables/useOptionsImage'
import { useSeo } from '~/composables/useSeo'
import { SITE_URL } from '~/data/fallback-data'
import type {
  ComponentCarousel,
  ComponentInstructions,
  ComponentMedia,
  Project,
} from '~/types/portfolio'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const useOptImage = useOptionsImage()
const { addNotification } = useNotifications()
const { projects, isLoading, isLoaded, loadPortfolioData, getProjectBySlug } = usePortfolioData()

const slug = computed(() => String(route.params.slug ?? ''))
const project = computed<Project | null>(() => getProjectBySlug(slug.value))

const activeGalleryIndex = ref(0)
const isGalleryImageLoading = ref(false)
const isLinksAccordionOpen = ref(false)
const galleryImageEl = ref<HTMLImageElement | null>(null)
const carouselIndexes = reactive<Record<number, number>>({})
const screenImageLoading = reactive<Record<string, boolean>>({})

// Swipe state para galeria principal
const galleryTouchStartX = ref(0)
const galleryTouchStartY = ref(0)
const gallerySwiped = ref(false)

// Swipe state para carrossel "Por tela"
const screenTouchStartX = ref(0)
const screenTouchStartY = ref(0)

watch(slug, () => {
  activeGalleryIndex.value = 0
  isLinksAccordionOpen.value = false
  isGalleryImageLoading.value = false
})

onMounted(async () => {
  if (!isLoaded.value) {
    await loadPortfolioData()
  }
})

const currentProjectIndex = computed(() =>
  project.value
    ? projects.value.findIndex((item) => item.slug_hash === project.value?.slug_hash)
    : -1
)

const prevProject = computed<Project | null>(() => {
  const idx = currentProjectIndex.value
  if (idx <= 0) return null
  return projects.value[idx - 1] ?? null
})

const nextProject = computed<Project | null>(() => {
  const idx = currentProjectIndex.value
  if (idx < 0 || idx >= projects.value.length - 1) return null
  return projects.value[idx + 1] ?? null
})

const galleryImages = computed(() => project.value?.images ?? [])
const currentGalleryImage = computed(
  () => galleryImages.value[activeGalleryIndex.value] ?? galleryImages.value[0] ?? null
)

watch(
  () => currentGalleryImage.value?.src,
  () => {
    if (!import.meta.client) return
    if (galleryImageEl.value?.complete && galleryImageEl.value.naturalWidth > 0) {
      isGalleryImageLoading.value = false
    } else {
      isGalleryImageLoading.value = true
    }
  }
)

const onGalleryImageReady = () => {
  isGalleryImageLoading.value = false
}

const selectGalleryImage = (index: number) => {
  if (index === activeGalleryIndex.value) return
  activeGalleryIndex.value = index
}

const prevGalleryImage = () => {
  if (galleryImages.value.length <= 1) return
  activeGalleryIndex.value =
    (activeGalleryIndex.value - 1 + galleryImages.value.length) % galleryImages.value.length
}

const nextGalleryImage = () => {
  if (galleryImages.value.length <= 1) return
  activeGalleryIndex.value = (activeGalleryIndex.value + 1) % galleryImages.value.length
}

const onGalleryTouchStart = (event: TouchEvent) => {
  const touch = event.touches[0]
  if (!touch) return
  galleryTouchStartX.value = touch.clientX
  galleryTouchStartY.value = touch.clientY
  gallerySwiped.value = false
}

const onGalleryTouchEnd = (event: TouchEvent) => {
  const touch = event.changedTouches[0]
  if (!touch) return
  const deltaX = touch.clientX - galleryTouchStartX.value
  const deltaY = touch.clientY - galleryTouchStartY.value

  if (Math.abs(deltaX) > 42 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
    gallerySwiped.value = true
    if (deltaX < 0) nextGalleryImage()
    else prevGalleryImage()
  }
}

const handleStageImageClick = () => {
  if (gallerySwiped.value) {
    gallerySwiped.value = false
    return
  }
  if (currentGalleryImage.value) {
    useOptImage.openModal(
      currentGalleryImage.value.src,
      currentGalleryImage.value.alt,
      galleryImages.value,
      activeGalleryIndex.value
    )
  }
}

const openScreenCarouselLightbox = (carousel: ComponentCarousel, index: number) => {
  const gallery = carousel.items.map((item) => ({
    src: item.url,
    alt: item.title,
  }))
  const active = gallery[index]
  if (!active) return
  useOptImage.openModal(active.src, active.alt, gallery, index)
}

const isLongLinkLabel = (label: string): boolean => label.trim().length > 16

const projectArchitectureSummary = computed(() => {
  if (!project.value) return ''
  if (project.value.architectureSummary) return project.value.architectureSummary
  const techNames = project.value.technologies.map((item) => item.name).join(', ')
  const categories = project.value.type_project
    .map((cat) => t(`projects.categories.${cat}`))
    .join(' • ')
  return t('projectDetail.architectureFallback', { categories, technologies: techNames })
})

const projectJsonLd = computed(() => {
  if (!project.value) return undefined
  const repoLink = project.value.external_links.find((l) =>
    l.url.toLowerCase().includes('github.com')
  )
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: project.value.title,
    description: project.value.description,
    url: `${SITE_URL}/projects/${project.value.slug_hash}`,
    image:
      project.value.card_banner ||
      project.value.images[0]?.src ||
      `${SITE_URL}/og-image.png`,
    programmingLanguage: project.value.technologies.map((t) => t.name),
    codeRepository: repoLink?.url,
    author: {
      '@type': 'Person',
      name: 'Rafael Leonan',
      url: SITE_URL,
    },
  }
})

useSeo(
  computed(() => project.value?.title ?? t('projectDetail.notFoundSeoTitle')),
  computed(() => project.value?.description ?? t('projectDetail.notFoundSeoDesc')),
  computed(
    () =>
      project.value?.card_banner ||
      project.value?.images[0]?.src ||
      `${SITE_URL}/og-image.png`
  ),
  projectJsonLd
)

const isComponentCarousel = (obj: unknown): obj is ComponentCarousel => {
  return (
    Boolean(obj) &&
    typeof obj === 'object' &&
    !Array.isArray(obj) &&
    'items' in (obj as Record<string, unknown>) &&
    Array.isArray((obj as ComponentCarousel).items)
  )
}

const isComponentInstructions = (obj: unknown): obj is ComponentInstructions[] => {
  return (
    Array.isArray(obj) &&
    obj.length > 0 &&
    typeof obj[0] === 'object' &&
    obj[0] !== null &&
    'instructions' in obj[0]
  )
}

const isComponentMedia = (obj: unknown): obj is ComponentMedia[] => {
  return (
    Array.isArray(obj) &&
    obj.length > 0 &&
    typeof obj[0] === 'object' &&
    obj[0] !== null &&
    'url' in obj[0] &&
    'text' in obj[0]
  )
}

const getCarouselIndex = (componentId: number, carousel: ComponentCarousel): number => {
  if (typeof carouselIndexes[componentId] === 'number') {
    return carouselIndexes[componentId]
  }
  return carousel.current_index ?? 0
}

const getScreenKey = (componentId: number, itemIndex: number) => `${componentId}-${itemIndex}`

const markScreenImageLoaded = (componentId: number, itemIndex: number) => {
  screenImageLoading[getScreenKey(componentId, itemIndex)] = false
}

const goToSlide = (componentId: number, index: number) => {
  carouselIndexes[componentId] = index
}

const showPrevSlide = (componentId: number, carousel: ComponentCarousel) => {
  const totalSlides = carousel.items.length
  if (totalSlides === 0) return
  const current = getCarouselIndex(componentId, carousel)
  carouselIndexes[componentId] = (current - 1 + totalSlides) % totalSlides
}

const showNextSlide = (componentId: number, carousel: ComponentCarousel) => {
  const totalSlides = carousel.items.length
  if (totalSlides === 0) return
  const current = getCarouselIndex(componentId, carousel)
  carouselIndexes[componentId] = (current + 1) % totalSlides
}

const onScreenTouchStart = (event: TouchEvent) => {
  const touch = event.touches[0]
  if (!touch) return
  screenTouchStartX.value = touch.clientX
  screenTouchStartY.value = touch.clientY
}

const onScreenTouchEnd = (
  event: TouchEvent,
  componentId: number,
  carousel: ComponentCarousel
) => {
  const touch = event.changedTouches[0]
  if (!touch) return
  const deltaX = touch.clientX - screenTouchStartX.value
  const deltaY = touch.clientY - screenTouchStartY.value

  if (Math.abs(deltaX) > 42 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
    if (deltaX < 0) showNextSlide(componentId, carousel)
    else showPrevSlide(componentId, carousel)
  }
}

const getPointerClass = (currentIndex: number, index: number, last: number): string => {
  if (currentIndex === index) return 'active'
  if (currentIndex + 1 === index || currentIndex - 1 === index) return 'show'
  if (currentIndex === 0 && currentIndex + 2 === index) return 'show'
  if (currentIndex === last - 1 && currentIndex - 2 === index) return 'show'
  return 'hidden'
}

const copyText = async (copyContent: string) => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(copyContent)
    } else {
      const textarea = document.createElement('textarea')
      textarea.value = copyContent
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    addNotification(t('projectDetail.copySuccess'), 'success', 4000)
  } catch {
    addNotification(t('projectDetail.copyError'), 'error', 4000)
  }
}

const getExternalLinkIcon = (label: string, url: string): string => {
  const combined = `${label} ${url}`.toLowerCase()
  if (combined.includes('github')) return 'code'
  if (combined.includes('figma')) return 'palette'
  if (combined.includes('docker')) return 'inventory_2'
  if (combined.includes('demo') || combined.includes('demonstração')) return 'rocket_launch'
  if (combined.includes('diagrama') || combined.includes('lucid')) return 'schema'
  return 'open_in_new'
}

const handleGoBack = () => {
  if (import.meta.client && window.history.length > 1) {
    router.back()
  } else {
    router.push('/projects')
  }
}
</script>

<template>
  <div class="w-100 d-flex d-flex--column">
    <!-- Estado de loading -->
    <div v-if="isLoading && !project" class="project-loading" aria-busy="true">
      <div class="project-loading__bar project-loading__bar--title"></div>
      <div class="project-loading__bar"></div>
      <div class="project-loading__bar project-loading__bar--gallery"></div>
    </div>

    <!-- Fallback 404 amigável -->
    <section v-else-if="!project" class="section">
      <div class="project-not-found">
        <span class="material-icons project-not-found__icon" aria-hidden="true">search_off</span>
        <h1 class="project-not-found__title">{{ t('projectDetail.notFoundTitle') }}</h1>
        <p class="project-not-found__desc">
          {{ t('projectDetail.notFoundDescBefore') }}
          <code>{{ slug }}</code>{{ t('projectDetail.notFoundDescAfter') }}
        </p>
        <div class="project-not-found__actions">
          <nuxt-link to="/projects" class="btn btn--sm">{{ t('projectDetail.allProjects') }}</nuxt-link>
          <nuxt-link to="/" class="btn btn--sm">{{ t('projectDetail.backHome') }}</nuxt-link>
        </div>
      </div>
    </section>

    <!-- Conteúdo do projeto -->
    <template v-else>
      <section class="section">
        <header class="project-hero">
          <div class="project-hero__top">
            <button type="button" class="project-hero__back" @click="handleGoBack">
              <span class="material-icons" aria-hidden="true">arrow_back</span>
              {{ t('common.back') }}
            </button>
            <h1 class="project-hero__title">{{ project.title }}</h1>
          </div>

          <div class="project-hero__meta">
            <span v-for="category in project.type_project" :key="category" class="project-hero__pill">
              {{ t(`projects.categories.${category}`) }}
            </span>
            <span v-if="project.post_date" class="project-hero__date">
              {{ t('projectDetail.publishedAt', { date: project.post_date }) }}
            </span>
          </div>

          <!-- Links externos: visíveis no desktop, accordion colapsável no mobile -->
          <div v-if="project.external_links.length > 0" class="project-hero__links-accordion">
            <button
              type="button"
              class="project-hero__links-toggle"
              :class="{ 'is-open': isLinksAccordionOpen }"
              :aria-expanded="isLinksAccordionOpen"
              aria-controls="project-external-links-panel"
              @click="isLinksAccordionOpen = !isLinksAccordionOpen"
            >
              <span class="project-hero__links-toggle-label">
                <span class="material-icons" aria-hidden="true">link</span>
                <span>{{ t('projectDetail.viewLinks', { count: project.external_links.length }) }}</span>
              </span>
              <span class="material-icons project-hero__links-arrow" aria-hidden="true">
                expand_more
              </span>
            </button>

            <div
              id="project-external-links-panel"
              class="project-hero__links-panel"
              :class="{ 'is-open': isLinksAccordionOpen }"
            >
              <div class="project-hero__links-inner">
                <div class="project-hero__links">
                  <a
                    v-for="(link, lKey) in project.external_links"
                    :key="`link-external-${lKey}`"
                    :href="link.url"
                    class="project-hero__link-btn"
                    :class="{ 'project-hero__link-btn--full': isLongLinkLabel(link.label) }"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <span class="material-icons" aria-hidden="true">
                      {{ getExternalLinkIcon(link.label, link.url) }}
                    </span>
                    <span class="project-hero__link-text">{{ link.label }}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          <!-- Tags de tecnologia lado a lado com quebra natural -->
          <div class="list-technologies">
            <div
              v-for="(tech, tKey) in project.technologies"
              :key="`tech-${tKey}`"
              class="badge-xs"
            >
              <img :src="tech.icon_url" width="12" height="12" :alt="tech.name" />
              <div class="badge-title">{{ tech.name }}</div>
              <div class="badge-version">{{ tech.version }}</div>
            </div>
          </div>
        </header>
      </section>

      <!-- Galeria interativa com proporção fixa (CLS zero) e swipe/scroll no mobile -->
      <section v-if="galleryImages.length > 0 && currentGalleryImage" class="section">
        <h2 class="title-content">{{ t('projectDetail.galleryHeading') }}</h2>
        <div class="project-gallery">
          <div
            class="project-gallery__stage"
            :class="{ 'is-loading': isGalleryImageLoading }"
            @touchstart.passive="onGalleryTouchStart"
            @touchend.passive="onGalleryTouchEnd"
          >
            <div v-if="isGalleryImageLoading" class="project-gallery__skeleton" aria-hidden="true"></div>
            <button
              v-if="galleryImages.length > 1"
              type="button"
              class="project-gallery__nav project-gallery__nav--prev"
              :aria-label="t('projectDetail.prevGalleryAria')"
              @click="prevGalleryImage"
            >
              <span class="material-icons">chevron_left</span>
            </button>
            <img
              ref="galleryImageEl"
              :key="currentGalleryImage.src"
              :src="currentGalleryImage.src"
              :alt="currentGalleryImage.alt"
              class="project-gallery__img"
              :class="{ 'is-ready': !isGalleryImageLoading }"
              @load="onGalleryImageReady"
              @error="onGalleryImageReady"
              @click="handleStageImageClick"
            />
            <button
              type="button"
              class="image-zoom-trigger"
              :aria-label="t('projectDetail.zoomGalleryAria')"
              :title="t('common.zoomImage')"
              @click.stop="handleStageImageClick"
            >
              <span class="material-icons" aria-hidden="true">zoom_in</span>
            </button>
            <button
              v-if="galleryImages.length > 1"
              type="button"
              class="project-gallery__nav project-gallery__nav--next"
              :aria-label="t('projectDetail.nextGalleryAria')"
              @click="nextGalleryImage"
            >
              <span class="material-icons">chevron_right</span>
            </button>
          </div>
          <div class="project-gallery__caption">
            <span>{{ currentGalleryImage.alt }}</span>
            <span>
              {{
                t('projectDetail.galleryHint', {
                  current: activeGalleryIndex + 1,
                  total: galleryImages.length,
                })
              }}
            </span>
          </div>
          <div v-if="galleryImages.length > 1" class="project-gallery__thumbs">
            <button
              v-for="(img, imgIdx) in galleryImages"
              :key="`thumb-${imgIdx}`"
              type="button"
              class="project-gallery__thumb"
              :class="{ 'is-active': imgIdx === activeGalleryIndex }"
              :aria-label="t('projectDetail.selectImageAria', { alt: img.alt })"
              @click="selectGalleryImage(imgIdx)"
            >
              <img :src="img.src" :alt="img.alt" loading="lazy" decoding="async" />
            </button>
          </div>
        </div>
      </section>

      <!-- Resumo e Arquitetura -->
      <section class="section">
        <div class="project-architecture">
          <h2>
            <span class="material-icons" aria-hidden="true">architecture</span>
            {{ t('projectDetail.architectureHeading') }}
          </h2>
          <p>{{ projectArchitectureSummary }}</p>
        </div>
      </section>

      <!-- Seções ricas do projeto -->
      <section
        v-for="(section, sKey) in project.sections"
        :key="`section-${sKey}-${section.id}`"
        class="section"
      >
        <h2 class="title-content"># {{ section.title }}</h2>
        <div v-for="(component, cKey) in section.components" :key="`component-${cKey}-${component.id}`">
          <div v-if="component.type === 'text'" class="component-text">
            <span v-html="component.content"></span>
          </div>

          <div
            v-else-if="
              component.type === 'carousel_image_with_text' &&
              isComponentCarousel(component.content)
            "
            class="slide-card-resume"
            @touchstart.passive="onScreenTouchStart"
            @touchend.passive="(e) => onScreenTouchEnd(e, component.id, component.content as ComponentCarousel)"
          >
            <div class="card-list">
              <div
                v-for="(item, iKey) in component.content.items"
                :key="`item-carousel-${iKey}`"
                class="card-resume"
                :class="{ active: getCarouselIndex(component.id, component.content) === iKey }"
              >
                <div class="card-title">{{ item.title }}</div>
                <div class="card-body">
                  <div class="resume-project">{{ item.text }}</div>
                  <div class="image-card">
                    <div
                      class="image"
                      :class="{ 'is-loading': screenImageLoading[getScreenKey(component.id, iKey)] !== false }"
                    >
                      <button
                        type="button"
                        class="image-zoom-trigger"
                        :aria-label="t('common.zoomImage')"
                        :title="t('common.zoomImage')"
                        @click="openScreenCarouselLightbox(component.content as ComponentCarousel, iKey)"
                      >
                        <span class="material-icons" aria-hidden="true">zoom_in</span>
                      </button>
                      <img
                        :src="item.url"
                        :alt="item.title"
                        loading="lazy"
                        decoding="async"
                        @load="markScreenImageLoaded(component.id, iKey)"
                        @error="markScreenImageLoaded(component.id, iKey)"
                        @click="openScreenCarouselLightbox(component.content as ComponentCarousel, iKey)"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="slide-pointers">
              <button
                type="button"
                class="btn-prev"
                :aria-label="t('projectDetail.prevSlideAria')"
                @click="showPrevSlide(component.id, component.content)"
              >
                <i class="material-icons">arrow_left</i>
              </button>
              <button
                v-for="(_, pKey) in component.content.items"
                :key="`pointer-carousel-${pKey}`"
                type="button"
                class="pointer"
                :aria-label="t('projectDetail.goToSlideAria', { index: pKey + 1 })"
                :class="
                  getPointerClass(
                    getCarouselIndex(component.id, component.content),
                    pKey,
                    component.content.items.length
                  )
                "
                @click="goToSlide(component.id, pKey)"
              ></button>
              <button
                type="button"
                class="btn-next"
                :aria-label="t('projectDetail.nextSlideAria')"
                @click="showNextSlide(component.id, component.content)"
              >
                <i class="material-icons">arrow_right</i>
              </button>
            </div>
          </div>

          <div
            v-else-if="
              component.type === 'code_or_instructions' &&
              isComponentInstructions(component.content)
            "
          >
            <div
              v-for="(instruction, itKey) in component.content"
              :key="`instruction-${itKey}`"
              class="component-instructions"
            >
              <span v-if="instruction.title" class="title-instructions">{{ instruction.title }}</span>
              <div class="list-instructions">
                <div
                  v-for="(inst, insKey) in instruction.instructions"
                  :key="`ins-${insKey}`"
                  class="item-instruction"
                >
                  <span>{{ insKey + 1 }}. </span><span v-html="inst.title"></span>
                  <div
                    v-if="inst.type === 'code'"
                    class="instruction-code"
                    role="button"
                    tabindex="0"
                    :aria-label="t('projectDetail.copyCommandAria', { command: inst.content })"
                    @click="copyText(inst.content)"
                    @keydown.enter="copyText(inst.content)"
                  >
                    <span class="material-icons" aria-hidden="true">terminal</span>
                    <pre class="code-content">{{ inst.content }}</pre>
                    <span class="material-icons" aria-hidden="true">content_copy</span>
                  </div>
                  <div v-else-if="inst.type === 'image'" class="instruction-image">
                    <img
                      :id="`img-component-${itKey}-${insKey}`"
                      :src="inst.content"
                      :alt="inst.title"
                      loading="lazy"
                      @click="useOptImage.openModal(inst.content, inst.title)"
                    />
                    <button
                      type="button"
                      class="image-zoom-trigger"
                      :aria-label="t('common.zoomImage')"
                      :title="t('common.zoomImage')"
                      @click="useOptImage.openModal(inst.content, inst.title)"
                    >
                      <span class="material-icons" aria-hidden="true">zoom_in</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div
            v-else-if="component.type === 'image_with_text' && isComponentMedia(component.content)"
          >
            <div
              v-for="(item, iKey) in component.content"
              :key="`image_with_text_${iKey}`"
              class="component-text-with-image"
            >
              <div class="text">{{ item.text }}</div>
              <div class="content-image">
                <img :src="item.url" :alt="item.title" loading="lazy" />
              </div>
            </div>
          </div>

          <div
            v-else-if="component.type === 'video_with_text' && isComponentMedia(component.content)"
          >
            <div
              v-for="(item, iKey) in component.content"
              :key="`video_with_text_${iKey}`"
              class="component-text-with-video"
            >
              <div class="text">{{ item.text }}</div>
              <div class="content-video">
                <iframe
                  :src="item.url"
                  :title="item.title"
                  frameborder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowfullscreen
                ></iframe>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Navegação entre projetos -->
      <section v-if="prevProject || nextProject" class="section">
        <nav class="project-pager" :aria-label="t('projectDetail.pagerAria')">
          <nuxt-link
            v-if="prevProject"
            :to="`/projects/${prevProject.slug_hash}`"
            class="project-pager__link"
          >
            <span>{{ t('projectDetail.prevProject') }}</span>
            <strong>{{ prevProject.title }}</strong>
          </nuxt-link>
          <nuxt-link
            v-if="nextProject"
            :to="`/projects/${nextProject.slug_hash}`"
            class="project-pager__link project-pager__link--next"
          >
            <span>{{ t('projectDetail.nextProject') }}</span>
            <strong>{{ nextProject.title }}</strong>
          </nuxt-link>
        </nav>
      </section>
    </template>
  </div>
</template>

<style scoped lang="scss">
@use "assets/style/project" as *;
</style>
