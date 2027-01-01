import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  type DocumentData,
  type Firestore,
} from 'firebase/firestore'
import type {
  BadgeCategory,
  Course,
  DataSource,
  Education,
  Experience,
  LegalDocument,
  LegalDocumentSlug,
  LocalizedTranslations,
  PortfolioData,
  Profile,
  Project,
  SoftSkill,
  SoftSkillFeedback,
  SplashPhrase,
  Trajectory,
} from '~/types/portfolio'
import { FIRESTORE_COLLECTIONS, PROFILE_DOC_ID } from '~/services/firebase/collections'
import { readCache, writeCache } from '~/services/firebase/cache'
import {
  FALLBACK_EDUCATION,
  FALLBACK_EXPERIENCES,
  FALLBACK_PROFILE,
} from '~/data/fallback-data'
import { FALLBACK_LEGAL_DOCUMENTS } from '~/data/legal-documents'
import { MockProjects } from '~/data/mock-projects'
import { MockCertificates } from '~/data/mock-certificates'
import { MockTechnologies, MockTrajectories } from '~/data/mock-homepage'
import { MockSoftSkills } from '~/data/mock-about'
import {
  EDUCATION_TRANSLATIONS,
  EXPERIENCES_TRANSLATIONS,
  LEGAL_DOCUMENTS_TRANSLATIONS,
  PROFILE_TRANSLATIONS,
  PROJECTS_TRANSLATIONS,
  SOFT_SKILLS_TRANSLATIONS,
  TECHNOLOGIES_TRANSLATIONS,
  slugifyCategoryKey,
} from '~/data/translations'

const FIRESTORE_TIMEOUT_MS = 4500

function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function mergeTranslations<T extends object>(
  remote: unknown,
  fallback?: LocalizedTranslations<T>
): LocalizedTranslations<T> | undefined {
  const remoteMap =
    remote && typeof remote === 'object' && !Array.isArray(remote)
      ? (remote as LocalizedTranslations<T>)
      : undefined

  if (!remoteMap && !fallback) return undefined

  const merged: LocalizedTranslations<T> = {}
  const locales: Array<'en' | 'es'> = ['en', 'es']

  for (const loc of locales) {
    const baseEntry = fallback?.[loc]
    const remoteEntry = remoteMap?.[loc]
    if (baseEntry || remoteEntry) {
      merged[loc] = {
        ...(baseEntry ? cloneData(baseEntry) : ({} as T)),
        ...(remoteEntry && typeof remoteEntry === 'object' ? cloneData(remoteEntry) : ({} as T)),
      }
    }
  }

  return Object.keys(merged).length > 0 ? merged : undefined
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number = FIRESTORE_TIMEOUT_MS): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Firestore request timeout after ${timeoutMs}ms`))
    }, timeoutMs)

    promise
      .then((result) => {
        clearTimeout(timer)
        resolve(result)
      })
      .catch((error) => {
        clearTimeout(timer)
        reject(error)
      })
  })
}

export function getFallbackPortfolioData(): PortfolioData {
  const profile: Profile = {
    ...cloneData(FALLBACK_PROFILE),
    translations: cloneData(PROFILE_TRANSLATIONS),
  }

  const experiences: Experience[] = cloneData(FALLBACK_EXPERIENCES).map((exp) => ({
    ...exp,
    translations: mergeTranslations(exp.translations, EXPERIENCES_TRANSLATIONS[exp.id]),
  }))

  const education: Education[] = cloneData(FALLBACK_EDUCATION).map((edu) => ({
    ...edu,
    translations: mergeTranslations(edu.translations, EDUCATION_TRANSLATIONS[edu.id]),
  }))

  const projects: Project[] = cloneData(MockProjects).map((proj) => ({
    ...proj,
    translations: mergeTranslations(proj.translations, PROJECTS_TRANSLATIONS[proj.slug_hash]),
  }))

  const technologies: BadgeCategory[] = cloneData(MockTechnologies).map((cat) => {
    const key = cat.id || slugifyCategoryKey(cat.title)
    return {
      ...cat,
      translations: mergeTranslations(cat.translations, TECHNOLOGIES_TRANSLATIONS[key]),
    }
  })

  const softSkills: SoftSkill[] = cloneData(MockSoftSkills).map((skill) => ({
    ...skill,
    translations: mergeTranslations(skill.translations, SOFT_SKILLS_TRANSLATIONS[skill.id]),
  }))

  const legalBase = cloneData(FALLBACK_LEGAL_DOCUMENTS)
  const legalDocuments: Record<LegalDocumentSlug, LegalDocument> = {
    privacy: {
      ...legalBase.privacy,
      translations: mergeTranslations(
        legalBase.privacy.translations,
        LEGAL_DOCUMENTS_TRANSLATIONS.privacy
      ),
    },
    terms: {
      ...legalBase.terms,
      translations: mergeTranslations(
        legalBase.terms.translations,
        LEGAL_DOCUMENTS_TRANSLATIONS.terms
      ),
    },
  }

  return {
    profile,
    experiences,
    education,
    projects,
    // Fase 1: courses (47 docs) e trajectories (9 docs) mantêm fallback pt-BR
    courses: cloneData(MockCertificates),
    technologies,
    trajectories: cloneData(MockTrajectories),
    softSkills,
    splashPhrases: [],
    legalDocuments,
  }
}

async function fetchCollectionWithFallback<T>(
  db: Firestore | null,
  collectionName: string,
  cacheKey: string,
  fallback: T[],
  mapper: (id: string, data: DocumentData) => T | null,
  sorter?: (a: T, b: T) => number,
  bypassCache: boolean = false,
  hydrateCached?: (items: T[]) => T[]
): Promise<{ items: T[]; source: DataSource }> {
  if (!bypassCache) {
    const cached = readCache<T[]>(cacheKey)
    if (cached && cached.length > 0) {
      const cloned = cloneData(cached)
      return { items: hydrateCached ? hydrateCached(cloned) : cloned, source: 'cache' }
    }
  }

  if (!db) {
    return { items: cloneData(fallback), source: 'fallback' }
  }

  try {
    const snapshot = await withTimeout(getDocs(collection(db, collectionName)))
    const mapped = snapshot.docs
      .map((snap) => mapper(snap.id, snap.data()))
      .filter((item): item is T => item !== null)

    if (mapped.length > 0) {
      if (sorter) {
        mapped.sort(sorter)
      }
      writeCache(cacheKey, mapped)
      return { items: cloneData(mapped), source: 'firestore' }
    }
  } catch (error) {
    if (import.meta.dev) {
      console.warn(`[Firestore] Fallback ativado para "${collectionName}":`, error)
    }
  }

  return { items: cloneData(fallback), source: 'fallback' }
}

async function fetchProfileWithFallback(
  db: Firestore | null,
  fallbackProfile: Profile,
  bypassCache: boolean = false
): Promise<{ item: Profile; source: DataSource }> {
  const cacheKey = 'profile'
  if (!bypassCache) {
    const cached = readCache<Profile>(cacheKey)
    if (cached && cached.name) {
      return {
        item: {
          ...cloneData(cached),
          translations: mergeTranslations(cached.translations, PROFILE_TRANSLATIONS),
        },
        source: 'cache',
      }
    }
  }

  if (!db) {
    return { item: cloneData(fallbackProfile), source: 'fallback' }
  }

  try {
    const ref = doc(db, FIRESTORE_COLLECTIONS.PROFILE, PROFILE_DOC_ID)
    const snap = await withTimeout(getDoc(ref))
    if (snap.exists()) {
      const data = snap.data()
      const merged: Profile = {
        ...cloneData(fallbackProfile),
        ...(data as Partial<Profile>),
        links:
          Array.isArray(data.links) && data.links.length > 0
            ? data.links
            : cloneData(fallbackProfile.links),
        translations: mergeTranslations(data.translations, PROFILE_TRANSLATIONS),
      }
      writeCache(cacheKey, merged)
      return { item: cloneData(merged), source: 'firestore' }
    }
  } catch (error) {
    if (import.meta.dev) {
      console.warn('[Firestore] Fallback ativado para "profile":', error)
    }
  }

  return { item: cloneData(fallbackProfile), source: 'fallback' }
}

async function fetchLegalDocumentsWithFallback(
  db: Firestore | null,
  fallbackDocs: Record<LegalDocumentSlug, LegalDocument>,
  bypassCache: boolean = false
): Promise<{ items: Record<LegalDocumentSlug, LegalDocument>; source: DataSource }> {
  const cacheKey = 'legal_documents'
  if (!bypassCache) {
    const cached = readCache<Record<LegalDocumentSlug, LegalDocument>>(cacheKey)
    if (cached && cached.privacy?.sections?.length && cached.terms?.sections?.length) {
      const cloned = cloneData(cached)
      cloned.privacy.translations = mergeTranslations(
        cloned.privacy.translations,
        LEGAL_DOCUMENTS_TRANSLATIONS.privacy
      )
      cloned.terms.translations = mergeTranslations(
        cloned.terms.translations,
        LEGAL_DOCUMENTS_TRANSLATIONS.terms
      )
      return { items: cloned, source: 'cache' }
    }
  }

  const merged = cloneData(fallbackDocs)

  if (!db) {
    return { items: merged, source: 'fallback' }
  }

  try {
    const snapshot = await withTimeout(
      getDocs(collection(db, FIRESTORE_COLLECTIONS.LEGAL_DOCUMENTS))
    )
    let updatedAny = false

    snapshot.docs.forEach((snap) => {
      const docSlug = snap.id as LegalDocumentSlug
      if (docSlug !== 'privacy' && docSlug !== 'terms') return
      const data = snap.data()
      if (!data.title || !Array.isArray(data.sections) || data.sections.length === 0) return

      merged[docSlug] = {
        ...merged[docSlug],
        slug: docSlug,
        title: String(data.title),
        subtitle: String(data.subtitle ?? merged[docSlug].subtitle),
        version: String(data.version ?? merged[docSlug].version),
        updatedAt: String(data.updatedAt ?? merged[docSlug].updatedAt),
        effectiveDate: String(data.effectiveDate ?? merged[docSlug].effectiveDate),
        summary: String(data.summary ?? merged[docSlug].summary),
        contactEmail: String(data.contactEmail ?? merged[docSlug].contactEmail),
        sections: data.sections.map((sec: Record<string, unknown>, idx: number) => ({
          id: String(sec.id ?? `section-${idx + 1}`),
          heading: String(sec.heading ?? ''),
          paragraphs: Array.isArray(sec.paragraphs) ? sec.paragraphs.map(String) : [],
          items: Array.isArray(sec.items) ? sec.items.map(String) : undefined,
        })),
        translations: mergeTranslations(
          data.translations,
          LEGAL_DOCUMENTS_TRANSLATIONS[docSlug]
        ),
      }
      updatedAny = true
    })

    if (updatedAny) {
      writeCache(cacheKey, merged)
      return { items: cloneData(merged), source: 'firestore' }
    }
  } catch (error) {
    if (import.meta.dev) {
      console.warn('[Firestore] Fallback ativado para "legal_documents":', error)
    }
  }

  return { items: merged, source: 'fallback' }
}

function sortPortfolioProjects(a: Project, b: Project): number {
  const featuredDiff = (b.featured ? 1 : 0) - (a.featured ? 1 : 0)
  if (featuredDiff !== 0) return featuredDiff
  return (a.order ?? a.id ?? 99) - (b.order ?? b.id ?? 99)
}

async function fetchPortfolioProjectsWithFallback(
  db: Firestore | null,
  fallbackProjects: Project[],
  bypassCache: boolean = false
): Promise<{ items: Project[]; source: DataSource }> {
  const cacheKey = 'projects'
  const sortedFallback = cloneData(fallbackProjects).sort(sortPortfolioProjects)

  if (!bypassCache) {
    const cached = readCache<Project[]>(cacheKey)
    if (cached && cached.length > 0) {
      const hydrated = cloneData(cached)
        .map((item) => ({
          ...item,
          translations: mergeTranslations(
            item.translations,
            PROJECTS_TRANSLATIONS[item.slug_hash]
          ),
        }))
        .sort(sortPortfolioProjects)
      return { items: hydrated, source: 'cache' }
    }
  }

  if (!db) {
    return { items: sortedFallback, source: 'fallback' }
  }

  try {
    const snapshot = await withTimeout(
      getDocs(collection(db, FIRESTORE_COLLECTIONS.PROJECTS))
    )

    const mapped = snapshot.docs
      .map((snap, idx): Project | null => {
        const data = snap.data()
        // Oculta projetos marcados como rascunho no backoffice (published === false)
        if (data.published === false) return null
        if (!data.title) return null

        const slug = String(data.slug_hash || data.slug || snap.id).trim()
        const banner = String(
          data.card_banner || data.coverUrl || data.ogBannerUrl || ''
        ).trim()

        const images =
          Array.isArray(data.images) && data.images.length > 0
            ? data.images
            : banner
              ? [{ src: banner, alt: String(data.title) }]
              : []

        return {
          id: typeof data.id === 'number' ? data.id : idx + 1,
          slug_hash: slug,
          title: String(data.title),
          type_project: Array.isArray(data.type_project) ? data.type_project : [],
          current_index: 0,
          images,
          description: String(data.description ?? data.architectureSummary ?? ''),
          architectureSummary: data.architectureSummary
            ? String(data.architectureSummary)
            : undefined,
          highlights: Array.isArray(data.highlights)
            ? data.highlights.map(String)
            : undefined,
          post_date: String(data.post_date ?? ''),
          external_links: Array.isArray(data.external_links) ? data.external_links : [],
          technologies: Array.isArray(data.technologies) ? data.technologies : [],
          sections: Array.isArray(data.sections) ? data.sections : [],
          comments: Array.isArray(data.comments) ? data.comments : [],
          card_banner: banner || undefined,
          updated_at: data.updated_at ? String(data.updated_at) : undefined,
          featured: Boolean(data.featured),
          order: typeof data.order === 'number' ? data.order : 99,
          translations: mergeTranslations(
            data.translations,
            PROJECTS_TRANSLATIONS[slug]
          ),
        }
      })
      .filter((item): item is Project => item !== null)
      .sort(sortPortfolioProjects)

    if (mapped.length > 0) {
      writeCache(cacheKey, mapped)
      return { items: cloneData(mapped), source: 'firestore' }
    }
  } catch (error) {
    if (import.meta.dev) {
      console.warn('[Firestore] Fallback estático ativado para "projects":', error)
    }
  }

  return { items: sortedFallback, source: 'fallback' }
}

export async function loadPortfolioBundle(
  db: Firestore | null,
  options: { bypassCache?: boolean } = {}
): Promise<{ data: PortfolioData; source: DataSource }> {
  const bypass = options.bypassCache ?? false
  const fallbackBundle = getFallbackPortfolioData()

  const [
    profileRes,
    experiencesRes,
    educationRes,
    projectsRes,
    coursesRes,
    technologiesRes,
    trajectoriesRes,
    softSkillsRes,
    splashPhrasesRes,
    legalDocsRes,
  ] = await Promise.all([
    fetchProfileWithFallback(db, fallbackBundle.profile, bypass),
    fetchCollectionWithFallback<Experience>(
      db,
      FIRESTORE_COLLECTIONS.EXPERIENCES,
      'experiences',
      fallbackBundle.experiences,
      (id, data) => {
        if (!data.company || !data.role) return null
        return {
          id,
          company: String(data.company),
          role: String(data.role),
          period: String(data.period ?? ''),
          startDate: String(data.startDate ?? ''),
          endDate: data.endDate ? String(data.endDate) : undefined,
          current: Boolean(data.current),
          contractType: data.contractType ? String(data.contractType) : undefined,
          location: data.location ? String(data.location) : undefined,
          summary: String(data.summary ?? ''),
          highlights: Array.isArray(data.highlights) ? data.highlights.map(String) : [],
          technologies: Array.isArray(data.technologies) ? data.technologies.map(String) : [],
          order: typeof data.order === 'number' ? data.order : 99,
          translations: mergeTranslations(data.translations, EXPERIENCES_TRANSLATIONS[id]),
        }
      },
      (a, b) => a.order - b.order,
      bypass,
      (items) =>
        items.map((item) => ({
          ...item,
          translations: mergeTranslations(item.translations, EXPERIENCES_TRANSLATIONS[item.id]),
        }))
    ),
    fetchCollectionWithFallback<Education>(
      db,
      FIRESTORE_COLLECTIONS.EDUCATION,
      'education',
      fallbackBundle.education,
      (id, data) => {
        if (!data.title || !data.institution) return null
        return {
          id,
          title: String(data.title),
          institution: String(data.institution),
          level: String(data.level ?? ''),
          duration: String(data.duration ?? ''),
          status: String(data.status ?? ''),
          image: String(data.image ?? '/images/default.png'),
          order: typeof data.order === 'number' ? data.order : 99,
          translations: mergeTranslations(data.translations, EDUCATION_TRANSLATIONS[id]),
        }
      },
      (a, b) => a.order - b.order,
      bypass,
      (items) =>
        items.map((item) => ({
          ...item,
          translations: mergeTranslations(item.translations, EDUCATION_TRANSLATIONS[item.id]),
        }))
    ),
    fetchPortfolioProjectsWithFallback(db, fallbackBundle.projects, bypass),
    fetchCollectionWithFallback<Course>(
      db,
      FIRESTORE_COLLECTIONS.COURSES,
      'courses',
      fallbackBundle.courses,
      (id, data) => {
        if (!data.title) return null
        return {
          id: data.id ? String(data.id) : id,
          link: String(data.link ?? '#'),
          certificate_id: String(data.certificate_id ?? ''),
          image: String(data.image ?? '/images/alura.svg'),
          title: String(data.title),
          description: String(data.description ?? ''),
          issuer: String(data.issuer ?? ''),
          issuer_date: String(data.issuer_date ?? ''),
          hours: data.hours ? String(data.hours) : undefined,
          techs: Array.isArray(data.techs) ? data.techs : [],
          tags: Array.isArray(data.tags) ? data.tags : [],
          translations: mergeTranslations(data.translations),
        }
      },
      undefined,
      bypass
    ),
    fetchCollectionWithFallback<BadgeCategory>(
      db,
      FIRESTORE_COLLECTIONS.TECHNOLOGIES,
      'technologies',
      fallbackBundle.technologies,
      (id, data) => {
        if (!data.title || !Array.isArray(data.badges)) return null
        const catTitle = String(data.title)
        const catKey = id || slugifyCategoryKey(catTitle)
        return {
          id,
          title: catTitle,
          order: typeof data.order === 'number' ? data.order : 99,
          badges: data.badges,
          translations: mergeTranslations(
            data.translations,
            TECHNOLOGIES_TRANSLATIONS[catKey] ?? TECHNOLOGIES_TRANSLATIONS[slugifyCategoryKey(catTitle)]
          ),
        }
      },
      (a, b) => (a.order ?? 99) - (b.order ?? 99),
      bypass,
      (items) =>
        items.map((item) => {
          const key = item.id || slugifyCategoryKey(item.title)
          return {
            ...item,
            translations: mergeTranslations(
              item.translations,
              TECHNOLOGIES_TRANSLATIONS[key] ??
                TECHNOLOGIES_TRANSLATIONS[slugifyCategoryKey(item.title)]
            ),
          }
        })
    ),
    fetchCollectionWithFallback<Trajectory>(
      db,
      FIRESTORE_COLLECTIONS.TRAJECTORIES,
      'trajectories',
      fallbackBundle.trajectories,
      (id, data) => {
        if (!data.year || !data.text) return null
        return {
          id,
          year: String(data.year),
          text: String(data.text),
          html: Array.isArray(data.html) ? data.html : [],
          translations: mergeTranslations(data.translations),
        }
      },
      (a, b) => Number(a.year) - Number(b.year),
      bypass
    ),
    fetchCollectionWithFallback<SoftSkill>(
      db,
      FIRESTORE_COLLECTIONS.SOFT_SKILLS,
      'soft_skills',
      fallbackBundle.softSkills,
      (id, data) => {
        if (!data.label) return null
        return {
          id,
          label: String(data.label),
          description: String(data.description ?? ''),
          icon: String(data.icon ?? 'star'),
          level: typeof data.level === 'number' ? data.level : 3,
          translations: mergeTranslations(data.translations, SOFT_SKILLS_TRANSLATIONS[id]),
        }
      },
      undefined,
      bypass,
      (items) =>
        items.map((item) => ({
          ...item,
          translations: mergeTranslations(item.translations, SOFT_SKILLS_TRANSLATIONS[item.id]),
        }))
    ),
    fetchCollectionWithFallback<SplashPhrase>(
      db,
      FIRESTORE_COLLECTIONS.SPLASH_PHRASES,
      'splash_phrases',
      [],
      (id, data) => {
        if (data.active === false || !data.text) return null
        return {
          id,
          text: String(data.text),
          author: String(data.author ?? ''),
          reference: data.reference ? String(data.reference) : undefined,
          active: true,
          order: typeof data.order === 'number' ? data.order : 99,
        }
      },
      (a, b) => a.order - b.order,
      bypass
    ),
    fetchLegalDocumentsWithFallback(db, fallbackBundle.legalDocuments, bypass),
  ])

  const sources: DataSource[] = [
    profileRes.source,
    experiencesRes.source,
    educationRes.source,
    projectsRes.source,
    coursesRes.source,
    technologiesRes.source,
    trajectoriesRes.source,
    softSkillsRes.source,
    splashPhrasesRes.source,
    legalDocsRes.source,
  ]

  const source: DataSource = sources.includes('firestore')
    ? 'firestore'
    : sources.includes('cache')
      ? 'cache'
      : 'fallback'

  return {
    data: {
      profile: profileRes.item,
      experiences: experiencesRes.items,
      education: educationRes.items,
      projects: projectsRes.items,
      courses: coursesRes.items,
      technologies: technologiesRes.items,
      trajectories: trajectoriesRes.items,
      softSkills: softSkillsRes.items,
      splashPhrases: splashPhrasesRes.items,
      legalDocuments: legalDocsRes.items,
    },
    source,
  }
}

export async function fetchSoftSkillFeedbacks(
  db: Firestore | null
): Promise<SoftSkillFeedback[]> {
  if (!db) return []
  try {
    const snapshot = await withTimeout(
      getDocs(collection(db, FIRESTORE_COLLECTIONS.SOFT_SKILL_FEEDBACK))
    )
    return snapshot.docs.map((snap) => {
      const data = snap.data()
      return {
        id: snap.id,
        soft_skill_id: String(data.softSkillId ?? ''),
        name: String(data.name ?? ''),
        cargo: String(data.cargo ?? ''),
        feedback: String(data.feedback ?? ''),
        levelSelected: typeof data.levelSelected === 'number' ? data.levelSelected : 0,
      }
    })
  } catch (error) {
    if (import.meta.dev) {
      console.warn('[Firestore] Não foi possível carregar feedbacks de soft skills:', error)
    }
    return []
  }
}

export interface ContactMessagePayload {
  name: string
  contact: string
  message: string
  sendingIn: Date
  browser: string
  so: string
  userAgent: string
  deviceType: 'Mobile' | 'Desktop'
  language: string
  dataIP: Record<string, unknown> | string
  userIP: string
  uid: string | null
}

export interface SoftSkillFeedbackPayload extends Omit<ContactMessagePayload, 'message'> {
  cargo: string
  feedback: string
  levelSelected: number
  labelFeedback: string
  softSkillId: string
}

export async function submitContactMessage(
  db: Firestore | null,
  payload: ContactMessagePayload
): Promise<void> {
  if (!db) {
    throw new Error('Firebase Firestore não configurado no ambiente atual.')
  }
  await addDoc(collection(db, FIRESTORE_COLLECTIONS.CONTACT_MESSAGES), payload)
}

export async function submitSoftSkillFeedback(
  db: Firestore | null,
  payload: SoftSkillFeedbackPayload
): Promise<void> {
  if (!db) {
    throw new Error('Firebase Firestore não configurado no ambiente atual.')
  }
  await addDoc(collection(db, FIRESTORE_COLLECTIONS.SOFT_SKILL_FEEDBACK), payload)
}
