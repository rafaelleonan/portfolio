import { computed } from 'vue'
import type {
  BadgeCategory,
  BadgeTech,
  DataSource,
  LegalDocument,
  LegalDocumentSlug,
  PortfolioData,
  Project,
} from '~/types/portfolio'
import {
  getFallbackPortfolioData,
  loadPortfolioBundle,
} from '~/services/firebase/portfolioService'

let inFlightLoad: Promise<PortfolioData> | null = null

export const usePortfolioData = () => {
  const data = useState<PortfolioData>('portfolio-data', () => getFallbackPortfolioData())
  const source = useState<DataSource>('portfolio-data-source', () => 'fallback')
  const isLoaded = useState<boolean>('portfolio-data-loaded', () => false)
  const isLoading = useState<boolean>('portfolio-data-loading', () => false)
  const lastUpdatedAt = useState<number>('portfolio-data-updated-at', () => Date.now())

  const loadPortfolioData = async (options: { bypassCache?: boolean } = {}): Promise<PortfolioData> => {
    if (!import.meta.client) {
      isLoaded.value = true
      return data.value
    }

    if (isLoaded.value && !options.bypassCache) {
      return data.value
    }

    if (inFlightLoad && !options.bypassCache) {
      return inFlightLoad
    }

    const { db } = useFirebase()
    isLoading.value = true

    inFlightLoad = loadPortfolioBundle(db, options)
      .then((result) => {
        data.value = result.data
        source.value = result.source
        isLoaded.value = true
        lastUpdatedAt.value = Date.now()
        return result.data
      })
      .catch(() => {
        // Fallback garantido: nunca deixa a interface vazia
        data.value = getFallbackPortfolioData()
        source.value = 'fallback'
        isLoaded.value = true
        return data.value
      })
      .finally(() => {
        isLoading.value = false
        inFlightLoad = null
      })

    return inFlightLoad
  }

  const refreshPortfolioData = () => loadPortfolioData({ bypassCache: true })

  const profile = computed(() => data.value.profile)
  const experiences = computed(() => data.value.experiences)
  const education = computed(() => data.value.education)
  const projects = computed(() => data.value.projects)
  const courses = computed(() => data.value.courses)
  const technologies = computed(() => data.value.technologies)
  const trajectories = computed(() => data.value.trajectories)
  const softSkills = computed(() => data.value.softSkills)
  const legalDocuments = computed(() => data.value.legalDocuments)

  const getLegalDocument = (slug: LegalDocumentSlug): LegalDocument =>
    data.value.legalDocuments[slug]

  const currentStackFlat = computed<BadgeTech[]>(() =>
    data.value.technologies.flatMap((category) =>
      category.badges.filter((badge) => badge.current === true)
    )
  )

  const currentStackByCategory = computed<BadgeCategory[]>(() =>
    data.value.technologies
      .map((category) => ({
        ...category,
        badges: category.badges.filter((badge) => badge.current === true),
      }))
      .filter((category) => category.badges.length > 0)
  )

  const getProjectBySlug = (slug: string): Project | null => {
    if (!slug) return null
    const normalized = slug.trim().toLowerCase()
    return (
      data.value.projects.find((item) => item.slug_hash.toLowerCase() === normalized) ?? null
    )
  }

  return {
    data,
    profile,
    experiences,
    education,
    projects,
    courses,
    technologies,
    trajectories,
    softSkills,
    legalDocuments,
    currentStackFlat,
    currentStackByCategory,
    source,
    isLoaded,
    isLoading,
    lastUpdatedAt,
    loadPortfolioData,
    refreshPortfolioData,
    getProjectBySlug,
    getLegalDocument,
  }
}
