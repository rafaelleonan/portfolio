export const FIRESTORE_COLLECTIONS = {
  PROFILE: 'profile',
  PROJECTS: 'projects',
  COURSES: 'courses',
  EXPERIENCES: 'experiences',
  EDUCATION: 'education',
  TECHNOLOGIES: 'technologies',
  TRAJECTORIES: 'trajectories',
  SOFT_SKILLS: 'soft_skills',
  SOFT_SKILL_FEEDBACK: 'soft_skill_feedback',
  CONTACT_MESSAGES: 'messages_contact',
  LEGAL_DOCUMENTS: 'legal_documents',
  SPLASH_PHRASES: 'splash_phrases',
} as const

export const PROFILE_DOC_ID = 'main'

export type FirestoreCollectionName =
  (typeof FIRESTORE_COLLECTIONS)[keyof typeof FIRESTORE_COLLECTIONS]
