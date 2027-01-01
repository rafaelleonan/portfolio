import type { Locale, SecondaryLocale } from '~/types/i18n'
import type {
  BadgeCategory,
  Course,
  Education,
  Experience,
  LegalDocument,
  LegalDocumentSlug,
  PortfolioData,
  Profile,
  Project,
  SoftSkill,
  Trajectory,
} from '~/types/portfolio'

function isSecondaryLocale(locale: Locale): locale is SecondaryLocale {
  return locale === 'en' || locale === 'es'
}

export function localizeProfile(profile: Profile, locale: Locale): Profile {
  if (!isSecondaryLocale(locale)) return profile
  const tr = profile.translations?.[locale]
  if (!tr) return profile

  return {
    ...profile,
    role: tr.role ?? profile.role,
    headline: tr.headline ?? profile.headline,
    bio: tr.bio ?? profile.bio,
    resumeSummary: tr.resumeSummary ?? profile.resumeSummary,
    location: tr.location ?? profile.location,
    country: tr.country ?? profile.country,
  }
}

export function localizeExperience(exp: Experience, locale: Locale): Experience {
  if (!isSecondaryLocale(locale)) return exp
  const tr = exp.translations?.[locale]
  if (!tr) return exp

  return {
    ...exp,
    role: tr.role ?? exp.role,
    period: tr.period ?? exp.period,
    contractType: tr.contractType ?? exp.contractType,
    location: tr.location ?? exp.location,
    summary: tr.summary ?? exp.summary,
    highlights:
      Array.isArray(tr.highlights) && tr.highlights.length > 0 ? tr.highlights : exp.highlights,
  }
}

export function localizeEducation(edu: Education, locale: Locale): Education {
  if (!isSecondaryLocale(locale)) return edu
  const tr = edu.translations?.[locale]
  if (!tr) return edu

  return {
    ...edu,
    title: tr.title ?? edu.title,
    level: tr.level ?? edu.level,
    duration: tr.duration ?? edu.duration,
    status: tr.status ?? edu.status,
  }
}

export function localizeProject(project: Project, locale: Locale): Project {
  if (!isSecondaryLocale(locale)) return project
  const tr = project.translations?.[locale]
  if (!tr) return project

  const localizedSections =
    Array.isArray(tr.sections) && tr.sections.length > 0
      ? tr.sections
      : tr.sectionTitles
        ? project.sections.map((sec) => ({
            ...sec,
            title: tr.sectionTitles?.[sec.title] ?? sec.title,
          }))
        : project.sections

  return {
    ...project,
    title: tr.title ?? project.title,
    description: tr.description ?? project.description,
    architectureSummary: tr.architectureSummary ?? project.architectureSummary,
    highlights:
      Array.isArray(tr.highlights) && tr.highlights.length > 0
        ? tr.highlights
        : project.highlights,
    post_date: tr.post_date ?? project.post_date,
    sections: localizedSections,
  }
}

export function localizeCourse(course: Course, locale: Locale): Course {
  if (!isSecondaryLocale(locale)) return course
  const tr = course.translations?.[locale]
  if (!tr) return course

  return {
    ...course,
    title: tr.title ?? course.title,
    description: tr.description ?? course.description,
  }
}

export function localizeBadgeCategory(category: BadgeCategory, locale: Locale): BadgeCategory {
  if (!isSecondaryLocale(locale)) return category
  const tr = category.translations?.[locale]
  if (!tr) return category

  return {
    ...category,
    title: tr.title ?? category.title,
  }
}

export function localizeTrajectory(trajectory: Trajectory, locale: Locale): Trajectory {
  if (!isSecondaryLocale(locale)) return trajectory
  const tr = trajectory.translations?.[locale]
  if (!tr) return trajectory

  return {
    ...trajectory,
    text: tr.text ?? trajectory.text,
    html: Array.isArray(tr.html) && tr.html.length > 0 ? tr.html : trajectory.html,
  }
}

export function localizeSoftSkill(skill: SoftSkill, locale: Locale): SoftSkill {
  if (!isSecondaryLocale(locale)) return skill
  const tr = skill.translations?.[locale]
  if (!tr) return skill

  return {
    ...skill,
    label: tr.label ?? skill.label,
    description: tr.description ?? skill.description,
  }
}

export function localizeLegalDocument(doc: LegalDocument, locale: Locale): LegalDocument {
  if (!isSecondaryLocale(locale)) return doc
  const tr = doc.translations?.[locale]
  if (!tr) return doc

  return {
    ...doc,
    title: tr.title ?? doc.title,
    subtitle: tr.subtitle ?? doc.subtitle,
    updatedAt: tr.updatedAt ?? doc.updatedAt,
    effectiveDate: tr.effectiveDate ?? doc.effectiveDate,
    summary: tr.summary ?? doc.summary,
    sections: Array.isArray(tr.sections) && tr.sections.length > 0 ? tr.sections : doc.sections,
  }
}

export function localizePortfolioData(data: PortfolioData, locale: Locale): PortfolioData {
  if (locale === 'pt-BR') {
    return data
  }

  const legalDocuments: Record<LegalDocumentSlug, LegalDocument> = {
    privacy: localizeLegalDocument(data.legalDocuments.privacy, locale),
    terms: localizeLegalDocument(data.legalDocuments.terms, locale),
  }

  return {
    profile: localizeProfile(data.profile, locale),
    experiences: data.experiences.map((exp) => localizeExperience(exp, locale)),
    education: data.education.map((edu) => localizeEducation(edu, locale)),
    projects: data.projects.map((proj) => localizeProject(proj, locale)),
    courses: data.courses.map((course) => localizeCourse(course, locale)),
    technologies: data.technologies.map((cat) => localizeBadgeCategory(cat, locale)),
    trajectories: data.trajectories.map((traj) => localizeTrajectory(traj, locale)),
    softSkills: data.softSkills.map((skill) => localizeSoftSkill(skill, locale)),
    splashPhrases: data.splashPhrases,
    legalDocuments,
  }
}
