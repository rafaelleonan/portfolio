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
  PortfolioData,
  Profile,
  Project,
  SoftSkill,
  SoftSkillFeedback,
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

const FIRESTORE_TIMEOUT_MS = 4500

function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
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
  return {
    profile: cloneData(FALLBACK_PROFILE),
    experiences: cloneData(FALLBACK_EXPERIENCES),
    education: cloneData(FALLBACK_EDUCATION),
    projects: cloneData(MockProjects),
    courses: cloneData(MockCertificates),
    technologies: cloneData(MockTechnologies),
    trajectories: cloneData(MockTrajectories),
    softSkills: cloneData(MockSoftSkills),
    legalDocuments: cloneData(FALLBACK_LEGAL_DOCUMENTS),
  }
}

async function fetchCollectionWithFallback<T>(
  db: Firestore | null,
  collectionName: string,
  cacheKey: string,
  fallback: T[],
  mapper: (id: string, data: DocumentData) => T | null,
  sorter?: (a: T, b: T) => number,
  bypassCache: boolean = false
): Promise<{ items: T[]; source: DataSource }> {
  if (!bypassCache) {
    const cached = readCache<T[]>(cacheKey)
    if (cached && cached.length > 0) {
      return { items: cloneData(cached), source: 'cache' }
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
  bypassCache: boolean = false
): Promise<{ item: Profile; source: DataSource }> {
  const cacheKey = 'profile'
  if (!bypassCache) {
    const cached = readCache<Profile>(cacheKey)
    if (cached && cached.name) {
      return { item: cloneData(cached), source: 'cache' }
    }
  }

  if (!db) {
    return { item: cloneData(FALLBACK_PROFILE), source: 'fallback' }
  }

  try {
    const ref = doc(db, FIRESTORE_COLLECTIONS.PROFILE, PROFILE_DOC_ID)
    const snap = await withTimeout(getDoc(ref))
    if (snap.exists()) {
      const data = snap.data()
      const merged: Profile = {
        ...cloneData(FALLBACK_PROFILE),
        ...(data as Partial<Profile>),
        links: Array.isArray(data.links) && data.links.length > 0
          ? data.links
          : cloneData(FALLBACK_PROFILE.links),
      }
      writeCache(cacheKey, merged)
      return { item: cloneData(merged), source: 'firestore' }
    }
  } catch (error) {
    if (import.meta.dev) {
      console.warn('[Firestore] Fallback ativado para "profile":', error)
    }
  }

  return { item: cloneData(FALLBACK_PROFILE), source: 'fallback' }
}

async function fetchLegalDocumentsWithFallback(
  db: Firestore | null,
  bypassCache: boolean = false
): Promise<{ items: Record<LegalDocumentSlug, LegalDocument>; source: DataSource }> {
  const cacheKey = 'legal_documents'
  if (!bypassCache) {
    const cached = readCache<Record<LegalDocumentSlug, LegalDocument>>(cacheKey)
    if (cached && cached.privacy?.sections?.length && cached.terms?.sections?.length) {
      return { items: cloneData(cached), source: 'cache' }
    }
  }

  const merged = cloneData(FALLBACK_LEGAL_DOCUMENTS)

  if (!db) {
    return { items: merged, source: 'fallback' }
  }

  try {
    const snapshot = await withTimeout(getDocs(collection(db, FIRESTORE_COLLECTIONS.LEGAL_DOCUMENTS)))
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

export async function loadPortfolioBundle(
  db: Firestore | null,
  options: { bypassCache?: boolean } = {}
): Promise<{ data: PortfolioData; source: DataSource }> {
  const bypass = options.bypassCache ?? false

  const [
    profileRes,
    experiencesRes,
    educationRes,
    projectsRes,
    coursesRes,
    technologiesRes,
    trajectoriesRes,
    softSkillsRes,
    legalDocsRes,
  ] = await Promise.all([
    fetchProfileWithFallback(db, bypass),
    fetchCollectionWithFallback<Experience>(
      db,
      FIRESTORE_COLLECTIONS.EXPERIENCES,
      'experiences',
      FALLBACK_EXPERIENCES,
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
        }
      },
      (a, b) => a.order - b.order,
      bypass
    ),
    fetchCollectionWithFallback<Education>(
      db,
      FIRESTORE_COLLECTIONS.EDUCATION,
      'education',
      FALLBACK_EDUCATION,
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
        }
      },
      (a, b) => a.order - b.order,
      bypass
    ),
    fetchCollectionWithFallback<Project>(
      db,
      FIRESTORE_COLLECTIONS.PROJECTS,
      'projects',
      MockProjects,
      (id, data) => {
        if (!data.slug_hash || !data.title) return null
        return {
          id: typeof data.id === 'number' ? data.id : Number(id) || 0,
          slug_hash: String(data.slug_hash),
          title: String(data.title),
          type_project: Array.isArray(data.type_project) ? data.type_project : [],
          current_index: 0,
          images: Array.isArray(data.images) ? data.images : [],
          description: String(data.description ?? ''),
          architectureSummary: data.architectureSummary ? String(data.architectureSummary) : undefined,
          highlights: Array.isArray(data.highlights) ? data.highlights.map(String) : undefined,
          post_date: String(data.post_date ?? ''),
          external_links: Array.isArray(data.external_links) ? data.external_links : [],
          technologies: Array.isArray(data.technologies) ? data.technologies : [],
          sections: Array.isArray(data.sections) ? data.sections : [],
          comments: Array.isArray(data.comments) ? data.comments : [],
          card_banner: data.card_banner ? String(data.card_banner) : undefined,
          updated_at: data.updated_at ? String(data.updated_at) : undefined,
          featured: Boolean(data.featured),
          order: typeof data.order === 'number' ? data.order : 99,
        }
      },
      (a, b) => (a.order ?? a.id) - (b.order ?? b.id),
      bypass
    ),
    fetchCollectionWithFallback<Course>(
      db,
      FIRESTORE_COLLECTIONS.COURSES,
      'courses',
      MockCertificates,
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
        }
      },
      undefined,
      bypass
    ),
    fetchCollectionWithFallback<BadgeCategory>(
      db,
      FIRESTORE_COLLECTIONS.TECHNOLOGIES,
      'technologies',
      MockTechnologies,
      (id, data) => {
        if (!data.title || !Array.isArray(data.badges)) return null
        return {
          id,
          title: String(data.title),
          order: typeof data.order === 'number' ? data.order : 99,
          badges: data.badges,
        }
      },
      (a, b) => (a.order ?? 99) - (b.order ?? 99),
      bypass
    ),
    fetchCollectionWithFallback<Trajectory>(
      db,
      FIRESTORE_COLLECTIONS.TRAJECTORIES,
      'trajectories',
      MockTrajectories,
      (id, data) => {
        if (!data.year || !data.text) return null
        return {
          id,
          year: String(data.year),
          text: String(data.text),
          html: Array.isArray(data.html) ? data.html : [],
        }
      },
      (a, b) => Number(a.year) - Number(b.year),
      bypass
    ),
    fetchCollectionWithFallback<SoftSkill>(
      db,
      FIRESTORE_COLLECTIONS.SOFT_SKILLS,
      'soft_skills',
      MockSoftSkills,
      (id, data) => {
        if (!data.label) return null
        return {
          id,
          label: String(data.label),
          description: String(data.description ?? ''),
          icon: String(data.icon ?? 'star'),
          level: typeof data.level === 'number' ? data.level : 3,
        }
      },
      undefined,
      bypass
    ),
    fetchLegalDocumentsWithFallback(db, bypass),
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
