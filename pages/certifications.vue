<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from '~/composables/useI18n'
import { usePortfolioData } from '~/composables/usePortfolioData'
import { useOptionsImage } from '~/composables/useOptionsImage'
import { useSeo } from '~/composables/useSeo'
import type { BadgeCategory, Course, CourseTech } from '~/types/portfolio'

const { t } = useI18n()
const { courses, technologies } = usePortfolioData()
const { openModal: openImageLightbox } = useOptionsImage()

const filterCertificateName = ref('')
const filterCertificateTechSelected = ref<string[]>([])
const searchTechnology = ref('')
const filterCertificateTypeSelected = ref<string[]>([])
const searchProjectType = ref('')
const isOpen = ref(false)
const isOpenTwo = ref(false)
const route = useRoute()
const router = useRouter()

const toggleOptionSelectTypeProject = (option: string) => {
  const upper = option.toUpperCase()
  if (!filterCertificateTypeSelected.value.includes(upper)) {
    filterCertificateTypeSelected.value.push(upper)
    searchProjectType.value = ''
  } else {
    filterCertificateTypeSelected.value = filterCertificateTypeSelected.value.filter(
      (opt) => opt !== upper
    )
  }
}

const toggleOptionSelect = (option: string) => {
  const upper = option.toUpperCase()
  if (!filterCertificateTechSelected.value.includes(upper)) {
    filterCertificateTechSelected.value.push(upper)
    searchTechnology.value = ''
  } else {
    filterCertificateTechSelected.value = filterCertificateTechSelected.value.filter(
      (opt) => opt !== upper
    )
  }
}

const closeDropdowns = (event: Event) => {
  const el = event.target as HTMLElement | null
  if (!el?.closest('.dropdown-container')) {
    isOpen.value = false
    isOpenTwo.value = false
  }
}

const CERT_TAG_OPTIONS = [
  'Frontend',
  'Mobile',
  'iOS',
  'Android',
  'Lógica',
  'Terminal',
  'DevOps',
  'POO',
  'Programação Funcional',
  'Desktop',
  'Web',
  'Backend',
  'API RESTful',
  'Fullstack',
  'Design',
] as const

const getCertTagLabel = (canonical: string): string => {
  const matched = CERT_TAG_OPTIONS.find((opt) => opt.toUpperCase() === canonical.toUpperCase())
  const key = matched ?? canonical
  return t(`certifications.tags.${key}`)
}

const placeholderSelectTypeProject = computed((): string => {
  if (filterCertificateTypeSelected.value.length === 0) return t('certifications.tagsPlaceholder')
  if (filterCertificateTypeSelected.value.length < 3) {
    return filterCertificateTypeSelected.value
      .map((val) => getCertTagLabel(val).toUpperCase())
      .join(', ')
  }
  return t('certifications.tagsSelected', { count: filterCertificateTypeSelected.value.length })
})

const placeholderSelectTechnology = computed((): string => {
  if (filterCertificateTechSelected.value.length === 0) return t('certifications.techPlaceholder')
  if (filterCertificateTechSelected.value.length < 3) {
    return filterCertificateTechSelected.value.join(', ')
  }
  return t('certifications.techSelected', { count: filterCertificateTechSelected.value.length })
})

const clearFilterProjectType = () => {
  filterCertificateTypeSelected.value = []
  searchProjectType.value = ''
}

const clearFilterTechnologies = () => {
  filterCertificateTechSelected.value = []
  searchTechnology.value = ''
}

const listProjectTypesSearch = computed((): string[] => {
  const value = searchProjectType.value.trim().toLowerCase()
  const listProjectTypes = [...CERT_TAG_OPTIONS]
  if (!value) return listProjectTypes
  return listProjectTypes.filter(
    (f) => f.toLowerCase().includes(value) || getCertTagLabel(f).toLowerCase().includes(value)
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

const computedCertifications = computed<Course[]>(() => {
  let list = courses.value

  if (filterCertificateTypeSelected.value.length > 0) {
    list = list.filter((cert) =>
      cert.tags.some((type) => filterCertificateTypeSelected.value.includes(type.toUpperCase()))
    )
  }

  if (filterCertificateTechSelected.value.length > 0) {
    list = list.filter((cert) =>
      cert.techs.some((tech: CourseTech) =>
        filterCertificateTechSelected.value.includes(tech.name.toUpperCase())
      )
    )
  }

  if (filterCertificateName.value.trim().length > 0) {
    const query = filterCertificateName.value.trim().toUpperCase()
    list = list.filter((cert) => cert.title.toUpperCase().includes(query))
  }

  return list
})

const toggleSelect = () => {
  isOpen.value = !isOpen.value
  if (isOpen.value) isOpenTwo.value = false
}

const toggleSelectTwo = () => {
  isOpenTwo.value = !isOpenTwo.value
  if (isOpenTwo.value) isOpen.value = false
}

const openCertificateLightbox = (index: number) => {
  const gallery = computedCertifications.value.map((cert) => ({
    src: cert.image,
    alt: `${cert.title} — ${cert.issuer} (${cert.issuer_date})`,
  }))
  const current = gallery[index]
  if (!current) return
  openImageLightbox(current.src, current.alt, gallery, index)
}

onMounted(() => {
  const rawId = route.query.id
  if (typeof rawId === 'string' && rawId.trim().length > 0) {
    const cert = courses.value.find((item) => item.id === rawId)
    if (cert) {
      filterCertificateName.value = cert.title
    }
    router.replace({ query: {} })
  }
  document.addEventListener('click', closeDropdowns)
})

onUnmounted(() => {
  document.removeEventListener('click', closeDropdowns)
})

useSeo(
  computed(() => t('seo.pages.certifications.title')),
  computed(() => t('seo.pages.certifications.description')),
  undefined,
  undefined,
  { pageType: 'CollectionPage' }
)
</script>

<template>
  <section class="section">
    <h1 class="title-sm text--uppercase" v-intersect="'fade-in-left'">
      {{ t('certifications.heading', { count: computedCertifications.length }) }}
    </h1>
    <div class="form-filters mt-1">
      <div class="form-filter col-4" v-intersect="'fade-in-left'">
        <input
          v-model="filterCertificateName"
          type="text"
          class="form-input"
          :placeholder="t('certifications.searchPlaceholder')"
          :aria-label="t('certifications.searchAria')"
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
              :aria-label="t('certifications.tagsAria')"
            />
            <span
              v-if="(filterCertificateTypeSelected.length > 0 || searchProjectType.length > 0) && !isOpen"
              class="material-icons clear-all"
              role="button"
              :aria-label="t('certifications.clearTagsAria')"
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
                    selected: filterCertificateTypeSelected.includes(option.toUpperCase()),
                    searched:
                      searchProjectType.toUpperCase() === option.toUpperCase() ||
                      searchProjectType.toUpperCase() === getCertTagLabel(option).toUpperCase(),
                  }"
                  @click="toggleOptionSelectTypeProject(option)"
                >
                  {{ getCertTagLabel(option) }}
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
              :aria-label="t('certifications.techAria')"
            />
            <span
              v-if="(filterCertificateTechSelected.length > 0 || searchTechnology.length > 0) && !isOpenTwo"
              class="material-icons clear-all"
              role="button"
              :aria-label="t('certifications.clearTechAria')"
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
                      selected: filterCertificateTechSelected.includes(tech.title.toUpperCase()),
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

    <div v-if="computedCertifications.length > 0" class="list-certs mt-2" v-intersect="'fade-in-bottom'">
      <a
        v-for="(cert, certIdx) in computedCertifications"
        :key="cert.id"
        :href="cert.link"
        target="_blank"
        rel="noopener noreferrer"
        class="card-link"
      >
        <div class="card-cert-media">
          <img :src="cert.image" :alt="cert.title" loading="lazy" decoding="async" />
          <button
            type="button"
            class="image-zoom-trigger card-cert-zoom"
            :aria-label="t('certifications.zoomAria', { title: cert.title })"
            :title="t('certifications.zoomTitle')"
            @click.prevent.stop="openCertificateLightbox(certIdx)"
          >
            <span class="material-icons" aria-hidden="true">zoom_in</span>
          </button>
        </div>
        <div class="card-l-text">
          <span class="card-l-title">{{ cert.title }}</span><br />
          <div class="tags">
            <span
              v-for="(tag, tKey) in cert.techs"
              :key="`tag-${tKey}`"
              class="tag"
              :class="tag.tag"
            >
              {{ tag.name }}
            </span>
          </div>
          <span class="card-l-subtitle">{{ cert.description }}</span>
        </div>
      </a>
    </div>

    <div
      v-else-if="
        filterCertificateName.length > 0 ||
        filterCertificateTechSelected.length > 0 ||
        filterCertificateTypeSelected.length > 0
      "
      class="not-found-projects mt-3"
    >
      {{ t('certifications.emptyFiltered') }}
      <div v-if="filterCertificateName.length > 0" class="item-not-found">
        {{ t('certifications.filterLabelCert', { value: filterCertificateName }) }}
      </div>
      <div v-if="filterCertificateTechSelected.length > 0" class="item-not-found">
        {{ t('certifications.filterLabelTech', { value: filterCertificateTechSelected.join(', ') }) }}
      </div>
      <div v-if="filterCertificateTypeSelected.length > 0" class="item-not-found">
        {{
          t('certifications.filterLabelTags', {
            value: filterCertificateTypeSelected.map((val) => getCertTagLabel(val)).join(', '),
          })
        }}
      </div>
    </div>

    <div v-else class="not-found-projects mt-3">
      {{ t('certifications.emptyDefault') }}
    </div>
  </section>
</template>

<style scoped lang="scss">
@use "assets/style/certifications" as *;
</style>
