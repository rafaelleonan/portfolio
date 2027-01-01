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
import { useI18n } from '~/composables/useI18n'
import { localizePortfolioData } from '~/utils/localizePortfolio'

let inFlightLoad: Promise<PortfolioData> | null = null

export const usePortfolioData = () => {
  const { locale } = useI18n()
  const rawData = useState<PortfolioData>('portfolio-data', () => getFallbackPortfolioData())
  const source = useState<DataSource>('portfolio-data-source', () => 'fallback')
  const isLoaded = useState<boolean>('portfolio-data-loaded', () => false)
  const isLoading = useState<boolean>('portfolio-data-loading', () => false)
  const lastUpdatedAt = useState<number>('portfolio-data-updated-at', () => Date.now())

  const loadPortfolioData = async (
    options: { bypassCache?: boolean } = {}
  ): Promise<PortfolioData> => {
    if (!import.meta.client) {
      isLoaded.value = true
      return rawData.value
    }

    if (isLoaded.value && !options.bypassCache) {
      return rawData.value
    }

    if (inFlightLoad && !options.bypassCache) {
      return inFlightLoad
    }

    const { db } = useFirebase()
    isLoading.value = true

    inFlightLoad = loadPortfolioBundle(db, options)
      .then((result) => {
        rawData.value = result.data
        source.value = result.source
        isLoaded.value = true
        lastUpdatedAt.value = Date.now()

        // Stale-While-Revalidate: se veio do cache local, revalida em segundo plano no Firestore
        // para refletir novos projetos/alterações do backoffice imediatamente sem esperar o TTL de 15min
        if (result.source === 'cache' && !options.bypassCache && db) {
          void loadPortfolioBundle(db, { bypassCache: true })
            .then((fresh) => {
              if (fresh.source === 'firestore') {
                rawData.value = fresh.data
                source.value = fresh.source
                lastUpdatedAt.value = Date.now()
              }
            })
            .catch(() => {
              // Mantém o cache atual silenciosamente se a revalidação falhar
            })
        }

        return result.data
      })
      .catch(() => {
        // Fallback garantido: nunca deixa a interface vazia
        rawData.value = getFallbackPortfolioData()
        source.value = 'fallback'
        isLoaded.value = true
        return rawData.value
      })
      .finally(() => {
        isLoading.value = false
        inFlightLoad = null
      })

    return inFlightLoad
  }

  const refreshPortfolioData = () => loadPortfolioData({ bypassCache: true })

  // Projeção reativa localizada (fallback automático campo a campo para pt-BR)
  const data = computed<PortfolioData>(() => localizePortfolioData(rawData.value, locale.value))

  const profile = computed(() => data.value.profile)
  const experiences = computed(() => data.value.experiences)
  const education = computed(() => data.value.education)
  const projects = computed(() => data.value.projects)
  const courses = computed(() => data.value.courses)
  const technologies = computed(() => data.value.technologies)
  const trajectories = computed(() => data.value.trajectories)
  const softSkills = computed(() => data.value.softSkills)
  const splashPhrases = computed(() => data.value.splashPhrases ?? [])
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
    rawData,
    profile,
    experiences,
    education,
    projects,
    courses,
    technologies,
    trajectories,
    softSkills,
    splashPhrases,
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
