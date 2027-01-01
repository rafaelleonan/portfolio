import type { SecondaryLocale } from '~/types/i18n'

export type DataSource = 'firestore' | 'cache' | 'fallback'

export type LocalizedTranslations<T> = Partial<Record<SecondaryLocale, T>>

export interface CacheEnvelope<T> {
  data: T
  timestamp: number
  version: number
}

export interface SocialLink {
  id: string
  label: string
  value: string
  url: string
  icon: string
  type: 'social' | 'contact'
}

export interface ProfileTranslation {
  role?: string
  headline?: string
  bio?: string
  resumeSummary?: string
  location?: string
  country?: string
}

export interface Profile {
  name: string
  role: string
  headline: string
  bio: string
  resumeSummary: string
  location: string
  city: string
  state: string
  country: string
  email: string
  phone: string
  phoneRaw: string
  website: string
  photoUrl: string
  ogImage: string
  availableForFreelance: boolean
  links: SocialLink[]
  translations?: LocalizedTranslations<ProfileTranslation>
}

export interface ExperienceTranslation {
  role?: string
  period?: string
  contractType?: string
  location?: string
  summary?: string
  highlights?: string[]
}

export interface Experience {
  id: string
  company: string
  role: string
  period: string
  startDate: string
  endDate?: string
  current: boolean
  contractType?: string
  location?: string
  summary: string
  highlights: string[]
  technologies: string[]
  order: number
  translations?: LocalizedTranslations<ExperienceTranslation>
}

export interface EducationTranslation {
  title?: string
  level?: string
  duration?: string
  status?: string
}

export interface Education {
  id: string
  title: string
  institution: string
  level: string
  duration: string
  status: string
  image: string
  order: number
  translations?: LocalizedTranslations<EducationTranslation>
}

export interface CourseTech {
  tag: string
  name: string
}

export interface CourseTranslation {
  title?: string
  description?: string
}

export interface Course {
  id: string
  link: string
  certificate_id: string
  image: string
  title: string
  description: string
  issuer: string
  issuer_date: string
  hours?: string
  techs: CourseTech[]
  tags: string[]
  translations?: LocalizedTranslations<CourseTranslation>
}

export interface BadgeTech {
  src: string
  title: string
  current?: boolean
  proficiency_level?: number
}

export interface BadgeCategoryTranslation {
  title?: string
}

export interface BadgeCategory {
  id?: string
  title: string
  order?: number
  badges: BadgeTech[]
  translations?: LocalizedTranslations<BadgeCategoryTranslation>
}

export interface TrajectoryItemLink {
  url: string
  text: string
}

export interface TrajectoryBlock {
  type: 'images' | 'links'
  data: TrajectoryItemLink[]
  text: string
}

export interface TrajectoryTranslation {
  text?: string
  html?: TrajectoryBlock[]
}

export interface Trajectory {
  id?: string
  text: string
  year: string
  html: TrajectoryBlock[]
  translations?: LocalizedTranslations<TrajectoryTranslation>
}

export interface SoftSkillTranslation {
  label?: string
  description?: string
}

export interface SoftSkill {
  id: string
  label: string
  description: string
  icon: string
  level: number
  translations?: LocalizedTranslations<SoftSkillTranslation>
}

export interface SoftSkillFeedback {
  id: string
  soft_skill_id: string
  name: string
  cargo: string
  feedback: string
  levelSelected: number
}

export interface ProjectImage {
  src: string
  alt: string
}

export interface ComponentMedia {
  id: number
  title: string
  text: string
  url: string
}

export interface Instruction {
  title: string
  type: 'code' | 'image' | string
  content: string
}

export interface ComponentInstructions {
  title: string
  instructions: Instruction[]
}

export interface ComponentCarousel {
  current_index: number
  items: ComponentMedia[]
}

export interface ExternalLink {
  label: string
  url: string
}

export interface ProjectTechnology {
  name: string
  version: string
  icon_url: string
}

export interface ProjectComponent {
  id: number
  type: 'text' | 'carousel_image_with_text' | 'code_or_instructions' | 'image_with_text' | 'video_with_text' | string
  content: string | ComponentMedia[] | ComponentCarousel | ComponentInstructions[]
}

export interface ProjectSection {
  id: number
  title: string
  order: number
  components: ProjectComponent[]
}

export interface ReactionComment {
  id: number
  list_users_id: number[]
  count: number
  reaction_type: string
}

export interface ReplyComment {
  id: number
  user_name: string
  content: string
  posted_at: string
  reactions: ReactionComment[]
}

export interface ProjectComment {
  id: number
  user_name: string
  content: string
  posted_at: string
  replies: ReplyComment[]
  reactions: ReactionComment[]
}

export type ProjectCategory =
  | 'Frontend'
  | 'Mobile'
  | 'Desktop'
  | 'Web'
  | 'Backend'
  | 'API RESTful'
  | 'Fullstack'
  | 'Design'

export interface ProjectSectionTranslation {
  id?: number
  title?: string
}

export interface ProjectTranslation {
  title?: string
  description?: string
  architectureSummary?: string
  highlights?: string[]
  post_date?: string
  sectionTitles?: Record<string, string>
  sections?: ProjectSection[]
}

export interface Project {
  id: number
  slug_hash: string
  title: string
  type_project: ProjectCategory[]
  current_index: number
  images: ProjectImage[]
  description: string
  architectureSummary?: string
  highlights?: string[]
  post_date: string
  external_links: ExternalLink[]
  technologies: ProjectTechnology[]
  sections: ProjectSection[]
  comments: ProjectComment[]
  card_banner?: string
  updated_at?: string
  featured?: boolean
  order?: number
  translations?: LocalizedTranslations<ProjectTranslation>
}

export type LegalDocumentSlug = 'privacy' | 'terms'

export interface LegalSection {
  id: string
  heading: string
  paragraphs: string[]
  items?: string[]
}

export interface LegalDocumentTranslation {
  title?: string
  subtitle?: string
  updatedAt?: string
  effectiveDate?: string
  summary?: string
  sections?: LegalSection[]
}

export interface LegalDocument {
  slug: LegalDocumentSlug
  title: string
  subtitle: string
  version: string
  updatedAt: string
  effectiveDate: string
  summary: string
  contactEmail: string
  sections: LegalSection[]
  translations?: LocalizedTranslations<LegalDocumentTranslation>
}

export interface SplashPhrase {
  id: string
  text: string
  author: string
  reference?: string
  active: boolean
  order: number
}

export interface PortfolioData {
  profile: Profile
  experiences: Experience[]
  education: Education[]
  projects: Project[]
  courses: Course[]
  technologies: BadgeCategory[]
  trajectories: Trajectory[]
  softSkills: SoftSkill[]
  splashPhrases?: SplashPhrase[]
  legalDocuments: Record<LegalDocumentSlug, LegalDocument>
}

export interface LoadingStage {
  id: 'init' | 'data' | 'assets' | 'ready'
  label: string
  weight: number
  completed: boolean
}

export interface GenericOption {
  label: string
  value: string
}
