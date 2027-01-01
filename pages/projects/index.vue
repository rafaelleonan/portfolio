<script lang="ts" setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from '~/composables/useI18n'
import { usePortfolioData } from '~/composables/usePortfolioData'
import { useSeo } from '~/composables/useSeo'
import type { BadgeCategory, Project, ProjectTechnology } from '~/types/portfolio'

const { t } = useI18n()

useSeo(
  computed(() => t('seo.pages.projects.title')),
  computed(() => t('seo.pages.projects.description')),
  undefined,
  undefined,
  { pageType: 'CollectionPage' }
)

const route = useRoute()
const router = useRouter()
const { projects: allProjects, technologies } = usePortfolioData()

const carouselRefs = ref<HTMLDivElement[]>([])
const isDragging = ref<boolean[]>([])
const startX = ref<number[]>([])
const startScrollLeft = ref<number[]>([])

const slideIndexMap = reactive<Record<string, number>>({})
const sliderTouchStartX = ref(0)
const sliderTouchStartY = ref(0)

const onCardSliderTouchStart = (event: TouchEvent) => {
  const touch = event.touches[0]
  if (!touch) return
  sliderTouchStartX.value = touch.clientX
  sliderTouchStartY.value = touch.clientY
}

const onCardSliderTouchEnd = (event: TouchEvent, project: Project) => {
  const touch = event.changedTouches[0]
  if (!touch) return
  const deltaX = touch.clientX - sliderTouchStartX.value
  const deltaY = touch.clientY - sliderTouchStartY.value
  if (Math.abs(deltaX) > 38 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
    event.stopPropagation()
    if (deltaX < 0) showNextSlide(project)
    else showPrevSlide(project)
  }
}

const filterProjectName = ref(typeof route.query.q === 'string' ? route.query.q : '')
const filterProjectTechSelected = ref<string[]>([])
const searchTechnology = ref('')
const filterProjectTypeSelected = ref<string[]>([])
const searchProjectType = ref('')
const isOpen = ref(false)
const isOpenTwo = ref(false)

watch(
  () => route.query.q,
  (nextQuery) => {
    if (typeof nextQuery === 'string') {
      filterProjectName.value = nextQuery
    }
  }
)

const getCurrentIndex = (project: Project): number => {
  const idx = slideIndexMap[project.slug_hash]
  if (typeof idx === 'number' && idx >= 0 && idx < project.images.length) {
    return idx
  }
  return 0
}

const goToProject = (slugHash: string) => {
  router.push(`/projects/${slugHash}`)
}

const showPrevSlide = (project: Project) => {
  const totalSlides = project.images.length
  if (totalSlides === 0) return
  const current = getCurrentIndex(project)
  slideIndexMap[project.slug_hash] = (current - 1 + totalSlides) % totalSlides
}

const showNextSlide = (project: Project) => {
  const totalSlides = project.images.length
  if (totalSlides === 0) return
  const current = getCurrentIndex(project)
  slideIndexMap[project.slug_hash] = (current + 1) % totalSlides
}

const isSlideVisibleOrAdjacent = (index: number, project: Project): boolean => {
  const total = project.images.length
  if (total <= 3) return true
  const current = getCurrentIndex(project)
  const diff = Math.abs(index - current)
  return diff <= 1 || diff === total - 1
}

const getSlideClass = (index: number, project: Project): string => {
  const current = getCurrentIndex(project)
  if (index === current) return 'active'
  if (index === current + 1) return 'prev prev-show'
  if (index > current) return 'prev'
  if (index === current - 1) return 'next next-show'
  if (index < current) return 'next'
  return ''
}

const getSlideClassImg = (index: number, project: Project): string => {
  const current = getCurrentIndex(project)
  const isMobile = project.type_project.includes('Mobile')
  if (!isMobile) return ''
  if (index === current + 1 || index === current - 1) return 'mobile'
  return ''
}

const getActiveImage = (project: Project) => {
  if (!project.images || project.images.length === 0) {
    return { src: project.card_banner || '/images/default.png', alt: project.title }
  }
  return project.images[getCurrentIndex(project)] ?? project.images[0]
}

const startDrag = (event: MouseEvent | TouchEvent, index: number) => {
  const target = carouselRefs.value[index]
  if (!target) return
  isDragging.value[index] = true
  startX.value[index] = event instanceof MouseEvent ? event.clientX : event.touches[0].clientX
  startScrollLeft.value[index] = target.scrollLeft
  document.body.style.userSelect = 'none'
}

const onDrag = (event: MouseEvent | TouchEvent) => {
  carouselRefs.value.forEach((carousel, index) => {
    if (isDragging.value[index] && carousel) {
      const x = event instanceof MouseEvent ? event.clientX : event.touches[0].clientX
      const distance = x - startX.value[index]
      carousel.scrollLeft = startScrollLeft.value[index] - distance
    }
  })
}

const stopDrag = () => {
  isDragging.value.fill(false)
  if (import.meta.client) {
    document.body.style.userSelect = 'auto'
  }
}

const closeDropdown = (event: Event) => {
  const el = event.target as HTMLElement | null
  if (!el?.closest('.dropdown-container')) {
    isOpen.value = false
    isOpenTwo.value = false
  }
}

const toggleOptionSelectTypeProject = (option: string) => {
  const upper = option.toUpperCase()
  if (!filterProjectTypeSelected.value.includes(upper)) {
    filterProjectTypeSelected.value.push(upper)
    searchProjectType.value = ''
  } else {
    filterProjectTypeSelected.value = filterProjectTypeSelected.value.filter((opt) => opt !== upper)
  }
}

const toggleOptionSelect = (option: string) => {
  const upper = option.toUpperCase()
  if (!filterProjectTechSelected.value.includes(upper)) {
    filterProjectTechSelected.value.push(upper)
    searchTechnology.value = ''
  } else {
    filterProjectTechSelected.value = filterProjectTechSelected.value.filter((opt) => opt !== upper)
  }
}

const computedProjects = computed<Project[]>(() => {
  let list = allProjects.value

  if (filterProjectTypeSelected.value.length > 0) {
    list = list.filter((project) =>
      project.type_project.some((type) =>
        filterProjectTypeSelected.value.includes(type.toUpperCase())
      )
    )
  }

  if (filterProjectTechSelected.value.length > 0) {
    list = list.filter((project) =>
      project.technologies.some((tech: ProjectTechnology) =>
        filterProjectTechSelected.value.includes(tech.name.toUpperCase())
      )
    )
  }

  if (filterProjectName.value.trim().length > 0) {
    const query = filterProjectName.value.trim().toUpperCase()
    list = list.filter(
      (project) =>
        project.title.toUpperCase().includes(query) ||
        project.description.toUpperCase().includes(query)
    )
  }

  return list
})

const PROJECT_TYPE_OPTIONS = [
  'Frontend',
  'Mobile',
  'Desktop',
  'Web',
  'Backend',
  'API RESTful',
  'Fullstack',
  'Design',
] as const

const getProjectTypeLabel = (canonical: string): string => {
  const matched = PROJECT_TYPE_OPTIONS.find((opt) => opt.toUpperCase() === canonical.toUpperCase())
  const key = matched ?? canonical
  return t(`projects.categories.${key}`)
}

const placeholderSelectTypeProject = computed((): string => {
  if (filterProjectTypeSelected.value.length === 0) return t('projects.tagsPlaceholder')
  if (filterProjectTypeSelected.value.length < 3) {
    return filterProjectTypeSelected.value.map((val) => getProjectTypeLabel(val).toUpperCase()).join(', ')
  }
  return t('projects.tagsSelected', { count: filterProjectTypeSelected.value.length })
})

const placeholderSelectTechnology = computed((): string => {
  if (filterProjectTechSelected.value.length === 0) return t('projects.techPlaceholder')
  if (filterProjectTechSelected.value.length < 3) {
    return filterProjectTechSelected.value.join(', ')
  }
  return t('projects.techSelected', { count: filterProjectTechSelected.value.length })
})

const clearFilterProjectType = () => {
  filterProjectTypeSelected.value = []
  searchProjectType.value = ''
}

const clearFilterTechnologies = () => {
  filterProjectTechSelected.value = []
  searchTechnology.value = ''
}

const listProjectTypesSearch = computed((): string[] => {
  const value = searchProjectType.value.trim().toLowerCase()
  const listProjectTypes = [...PROJECT_TYPE_OPTIONS]
  if (!value) return listProjectTypes
  return listProjectTypes.filter(
    (f) => f.toLowerCase().includes(value) || getProjectTypeLabel(f).toLowerCase().includes(value)
  )
})

const listTechnologiesSearch = computed((): BadgeCategory[] => {
  const value = searchTechnology.value.trim().toUpperCase()
  if (!value) return technologies.value
  return technologies.value
    .map((group) => ({
      ...group,
      badges: group.badges.filter((tech) => tech.title.toUpperCase().includes(value)),
    }))
    .filter((group) => group.badges.length > 0)
})

const toggleSelect = () => {
  isOpen.value = !isOpen.value
  if (isOpen.value) isOpenTwo.value = false
}

const toggleSelectTwo = () => {
  isOpenTwo.value = !isOpenTwo.value
  if (isOpenTwo.value) isOpen.value = false
}

onMounted(async () => {
  await nextTick()
  window.addEventListener('mousemove', onDrag)
  window.addEventListener('mouseup', stopDrag)
  window.addEventListener('touchmove', onDrag, { passive: true })
  window.addEventListener('touchend', stopDrag)
  document.addEventListener('click', closeDropdown)
})

onUnmounted(() => {
  window.removeEventListener('mousemove', onDrag)
  window.removeEventListener('mouseup', stopDrag)
  window.removeEventListener('touchmove', onDrag)
  window.removeEventListener('touchend', stopDrag)
  document.removeEventListener('click', closeDropdown)
})
</script>

<template>
  <section class="section">
    <h1 class="title-sm" v-intersect="'fade-in-left'">{{ t('projects.heading') }}</h1>

    <div class="form-filters mt-1">
      <div class="form-filter col-4" v-intersect="'fade-in-left'">
        <input
          v-model="filterProjectName"
          type="text"
          class="form-input"
          :placeholder="t('projects.searchPlaceholder')"
          :aria-label="t('projects.searchAria')"
        />
      </div>

      <div class="form-filter z-index-997 col-4" v-intersect="'fade-in-left'">
        <div class="dropdown-container" @click.stop>
          <div class="input-box" @click="toggleSelect">
            <input
              v-model="searchProjectType"
              type="text"
              :placeholder="placeholderSelectTypeProject"
              class="input"
              :aria-label="t('projects.tagsAria')"
            />
            <span
              v-if="(filterProjectTypeSelected.length > 0 || searchProjectType.length > 0) && !isOpen"
              class="material-icons clear-all"
              role="button"
              :aria-label="t('projects.clearTagsAria')"
              @click.stop="clearFilterProjectType"
            >
              close
            </span>
            <span v-else class="material-icons icon-dropdown" aria-hidden="true">
              {{ isOpen ? 'keyboard_arrow_up' : 'keyboard_arrow_down' }}
            </span>
          </div>

          <ul v-if="isOpen" class="dropdown">
            <template v-if="listProjectTypesSearch.length > 0">
              <li v-for="(option, key) in listProjectTypesSearch" :key="`option-${key}`">
                <div
                  class="option"
                  :class="{
                    selected: filterProjectTypeSelected.includes(option.toUpperCase()),
                    searched:
                      searchProjectType.toUpperCase() === option.toUpperCase() ||
                      searchProjectType.toUpperCase() === getProjectTypeLabel(option).toUpperCase(),
                  }"
                  @click="toggleOptionSelectTypeProject(option)"
                >
                  {{ getProjectTypeLabel(option) }}
                  <span class="material-icons remove">close</span>
                </div>
              </li>
            </template>
            <li v-else class="not-found-results">{{ t('common.noResults') }}</li>
          </ul>
        </div>
      </div>

      <div class="form-filter col-4" v-intersect="'fade-in-left'">
        <div class="dropdown-container" @click.stop>
          <div class="input-box" @click="toggleSelectTwo">
            <input
              v-model="searchTechnology"
              type="text"
              :placeholder="placeholderSelectTechnology"
              class="input"
              :aria-label="t('projects.techAria')"
            />
            <span
              v-if="(filterProjectTechSelected.length > 0 || searchTechnology.length > 0) && !isOpenTwo"
              class="material-icons clear-all"
              role="button"
              :aria-label="t('projects.clearTechAria')"
              @click.stop="clearFilterTechnologies"
            >
              close
            </span>
            <span v-else class="material-icons icon-dropdown" aria-hidden="true">
              {{ isOpenTwo ? 'keyboard_arrow_up' : 'keyboard_arrow_down' }}
            </span>
          </div>

          <ul v-if="isOpenTwo" class="dropdown">
            <template v-if="listTechnologiesSearch.length > 0">
              <li v-for="(option, key) in listTechnologiesSearch" :key="`option-${key}`">
                <div class="select-group">
                  <span class="title-group">{{ option.title }}</span>
                  <div
                    v-for="(tech, techKey) in option.badges"
                    :key="`option-key-tech-${techKey}`"
                    class="option-group"
                    :class="{
                      selected: filterProjectTechSelected.includes(tech.title.toUpperCase()),
                      searched: searchTechnology.toUpperCase() === tech.title.toUpperCase(),
                    }"
                    @click="toggleOptionSelect(tech.title)"
                  >
                    {{ tech.title }}
                    <span class="material-icons remove">close</span>
                  </div>
                </div>
              </li>
            </template>
            <li v-else class="not-found-results">{{ t('common.noResults') }}</li>
          </ul>
        </div>
      </div>
    </div>

    <template v-if="computedProjects.length > 0">
      <article
        v-for="(project, pKey) in computedProjects"
        :key="project.slug_hash"
        class="card-project mt-4"
        tabindex="0"
        role="link"
        :aria-label="t('projects.openDetailsAria', { title: project.title })"
        v-intersect="'fade-in-bottom'"
        @click="goToProject(project.slug_hash)"
        @keydown.enter="goToProject(project.slug_hash)"
      >
        <div class="images-project">
          <div class="background-blur">
            <img
              class="background-image"
              :src="getActiveImage(project).src"
              :alt="getActiveImage(project).alt"
              loading="lazy"
            />
            <div class="background-filter"></div>
          </div>
          <div
            class="slider"
            @touchstart.passive="onCardSliderTouchStart"
            @touchend.passive="(event) => onCardSliderTouchEnd(event, project)"
          >
            <div class="slides">
              <div
                v-for="(slide, iKey) in project.images"
                :key="`key_image_${iKey}`"
                :class="getSlideClass(iKey, project)"
              >
                <img
                  v-if="isSlideVisibleOrAdjacent(iKey, project)"
                  :src="slide.src"
                  :alt="slide.alt"
                  :class="getSlideClassImg(iKey, project)"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
            <i
              v-if="project.images.length > 1"
              class="btn-prev material-icons"
              role="button"
              :aria-label="t('projects.prevImageAria')"
              @click.stop="showPrevSlide(project)"
            >
              arrow_back_ios
            </i>
            <i
              v-if="project.images.length > 1"
              class="btn-next material-icons"
              role="button"
              :aria-label="t('projects.nextImageAria')"
              @click.stop="showNextSlide(project)"
            >
              arrow_forward_ios
            </i>
          </div>
        </div>

        <div class="resume-project">
          <div class="header">
            <span class="title">{{ project.title }}</span>
            <nuxt-link
              :to="`/projects/${project.slug_hash}`"
              :aria-label="t('projects.viewDetailsAria')"
              @click.stop
            >
              <i class="material-icons">open_in_new</i>
            </nuxt-link>
          </div>
          <div
            ref="carouselRefs"
            class="carousel-techs"
            @click.stop
            @mousedown.passive="(event) => startDrag(event, pKey)"
            @touchstart.passive="(event) => startDrag(event, pKey)"
          >
            <div
              v-for="(tech, techKey) in project.technologies"
              :key="`tech-key-${techKey}`"
              class="badge-xs slide-techs"
            >
              <img
                v-if="tech.icon_url"
                :src="tech.icon_url"
                width="12"
                height="12"
                :alt="tech.name"
                loading="lazy"
                decoding="async"
              />
              <div class="badge-title">{{ tech.name }}</div>
              <div v-if="tech.version" class="badge-version">{{ tech.version }}</div>
            </div>
          </div>
          <div class="text-resume">
            {{ project.description }}
          </div>
        </div>
      </article>
    </template>

    <div
      v-else-if="
        filterProjectName.length > 0 ||
        filterProjectTechSelected.length > 0 ||
        filterProjectTypeSelected.length > 0
      "
      class="not-found-projects mt-3"
    >
      {{ t('projects.emptyFiltered') }}
      <div v-if="filterProjectName.length > 0" class="item-not-found">
        {{ t('projects.filterLabelName', { value: filterProjectName }) }}
      </div>
      <div v-if="filterProjectTechSelected.length > 0" class="item-not-found">
        {{ t('projects.filterLabelTech', { value: filterProjectTechSelected.join(', ') }) }}
      </div>
      <div v-if="filterProjectTypeSelected.length > 0" class="item-not-found">
        {{
          t('projects.filterLabelTags', {
            value: filterProjectTypeSelected.map((val) => getProjectTypeLabel(val)).join(', '),
          })
        }}
      </div>
    </div>

    <div v-else class="not-found-projects mt-3">
      {{ t('projects.emptyDefault') }}
    </div>
  </section>
</template>

<style scoped lang="scss">
@use "assets/style/projects" as *;
</style>
