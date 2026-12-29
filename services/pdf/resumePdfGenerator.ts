import type { PortfolioData } from '~/types/portfolio'
import { SITE_URL } from '~/data/fallback-data'
import { DEFAULT_LOCALE, LOCALE_META, type Locale } from '~/types/i18n'
import { translateForLocale } from '~/composables/useI18n'

const PAGE_WIDTH = 210 // A4 mm
const PAGE_HEIGHT = 297
const MARGIN_X = 16
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2
const FOOTER_MARGIN = 16

const COLOR_NAVY: [number, number, number] = [27, 41, 50]
const COLOR_GOLD: [number, number, number] = [176, 146, 108]
const COLOR_TEXT: [number, number, number] = [34, 42, 48]
const COLOR_MUTED: [number, number, number] = [95, 106, 114]
const COLOR_BORDER: [number, number, number] = [220, 224, 228]

function sanitizeText(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

export async function buildResumePdfDocument(
  data: PortfolioData,
  locale: Locale = DEFAULT_LOCALE
) {
  const t = (key: string, params?: Record<string, string | number>) =>
    translateForLocale(locale, key, params)
  const intlLocale = LOCALE_META[locale]?.intlLocale ?? LOCALE_META[DEFAULT_LOCALE].intlLocale

  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  })

  let cursorY = 0

  const addNewPage = () => {
    doc.addPage()
    cursorY = 18
  }

  const ensureSpace = (neededMm: number) => {
    if (cursorY + neededMm > PAGE_HEIGHT - FOOTER_MARGIN) {
      addNewPage()
    }
  }

  const drawSectionHeading = (title: string) => {
    ensureSpace(14)
    cursorY += 3
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10.5)
    doc.setTextColor(...COLOR_NAVY)
    doc.text(title.toUpperCase(), MARGIN_X, cursorY)
    cursorY += 1.8
    doc.setDrawColor(...COLOR_GOLD)
    doc.setLineWidth(0.6)
    doc.line(MARGIN_X, cursorY, MARGIN_X + CONTENT_WIDTH, cursorY)
    cursorY += 4.5
  }

  // ===== HEADER BANNER =====
  const headerHeight = 36
  doc.setFillColor(...COLOR_NAVY)
  doc.rect(0, 0, PAGE_WIDTH, headerHeight, 'F')

  doc.setFillColor(...COLOR_GOLD)
  doc.rect(0, headerHeight - 1.5, PAGE_WIDTH, 1.5, 'F')

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.setTextColor(255, 255, 255)
  doc.text(data.profile.name.toUpperCase(), MARGIN_X, 14)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10.5)
  doc.setTextColor(230, 217, 202)
  doc.text(data.profile.role.toUpperCase(), MARGIN_X, 20.5)

  const linkedin = data.profile.links.find((l) => l.id === 'linkedin')?.url ?? 'https://www.linkedin.com/in/rafael-leonan'
  const github = data.profile.links.find((l) => l.id === 'github')?.url ?? 'https://github.com/rafaelleonan'

  doc.setFontSize(8.5)
  doc.setTextColor(232, 234, 235)
  const contactLine1 = `${data.profile.email}  •  ${data.profile.phone}  •  ${data.profile.location}`
  const contactLine2 = `${data.profile.website || SITE_URL}  •  ${linkedin.replace('https://www.', '')}  •  ${github.replace('https://', '')}`
  doc.text(contactLine1, MARGIN_X, 27)
  doc.text(contactLine2, MARGIN_X, 31.8)

  cursorY = headerHeight + 8

  // ===== RESUMO PROFISSIONAL =====
  drawSectionHeading(t('pdf.resumeSummary'))
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9.5)
  doc.setTextColor(...COLOR_TEXT)
  const summaryLines = doc.splitTextToSize(
    sanitizeText(data.profile.resumeSummary || data.profile.bio),
    CONTENT_WIDTH
  ) as string[]
  ensureSpace(summaryLines.length * 4.4 + 3)
  doc.text(summaryLines, MARGIN_X, cursorY)
  cursorY += summaryLines.length * 4.4 + 3

  // ===== EXPERIÊNCIA PROFISSIONAL =====
  drawSectionHeading(t('pdf.resumeExperience'))
  for (const exp of data.experiences) {
    const summaryWrapped = doc.splitTextToSize(sanitizeText(exp.summary), CONTENT_WIDTH) as string[]
    const estimatedHeight = 12 + summaryWrapped.length * 4.2 + exp.highlights.length * 4.5 + 4
    ensureSpace(Math.min(estimatedHeight, 40))

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.setTextColor(...COLOR_NAVY)
    doc.text(exp.role, MARGIN_X, cursorY)

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.8)
    doc.setTextColor(...COLOR_GOLD)
    const periodWidth = doc.getTextWidth(exp.period)
    doc.text(exp.period, PAGE_WIDTH - MARGIN_X - periodWidth, cursorY)
    cursorY += 4.3

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(...COLOR_MUTED)
    const companyLine = [exp.company, exp.location, exp.contractType].filter(Boolean).join(' • ')
    doc.text(companyLine, MARGIN_X, cursorY)
    cursorY += 4.4

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(...COLOR_TEXT)
    doc.text(summaryWrapped, MARGIN_X, cursorY)
    cursorY += summaryWrapped.length * 4.1 + 1.2

    for (const item of exp.highlights.slice(0, 3)) {
      const bulletLines = doc.splitTextToSize(`• ${sanitizeText(item)}`, CONTENT_WIDTH - 3) as string[]
      ensureSpace(bulletLines.length * 4 + 1)
      doc.setFontSize(8.8)
      doc.setTextColor(...COLOR_TEXT)
      doc.text(bulletLines, MARGIN_X + 2, cursorY)
      cursorY += bulletLines.length * 4 + 0.8
    }

    if (exp.technologies.length > 0) {
      const techLine = t('pdf.resumeStack', { stack: exp.technologies.join(', ') })
      const techWrapped = doc.splitTextToSize(techLine, CONTENT_WIDTH) as string[]
      ensureSpace(techWrapped.length * 3.8 + 2)
      doc.setFont('helvetica', 'italic')
      doc.setFontSize(8.2)
      doc.setTextColor(...COLOR_MUTED)
      doc.text(techWrapped, MARGIN_X, cursorY)
      cursorY += techWrapped.length * 3.8 + 2.5
    } else {
      cursorY += 2
    }
  }

  // ===== HABILIDADES TÉCNICAS =====
  drawSectionHeading(t('pdf.resumeSkills'))
  const compactCategories = data.technologies.slice(0, 6)
  for (const cat of compactCategories) {
    const names = cat.badges
      .slice()
      .sort((a, b) => (b.proficiency_level ?? 0) - (a.proficiency_level ?? 0))
      .map((b) => b.title)
      .join(', ')
    const fullLine = `${cat.title}: ${names}`
    const wrapped = doc.splitTextToSize(fullLine, CONTENT_WIDTH) as string[]
    ensureSpace(wrapped.length * 4.1 + 1.5)

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.8)
    doc.setTextColor(...COLOR_NAVY)
    const labelText = `${cat.title}: `
    doc.text(labelText, MARGIN_X, cursorY)

    const labelW = doc.getTextWidth(labelText)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(...COLOR_TEXT)
    const firstPartWrapped = doc.splitTextToSize(names, CONTENT_WIDTH - labelW) as string[]
    if (firstPartWrapped.length === 1) {
      doc.text(firstPartWrapped[0], MARGIN_X + labelW, cursorY)
      cursorY += 4.3
    } else {
      const allLines = doc.splitTextToSize(fullLine, CONTENT_WIDTH) as string[]
      // Clear single line and draw clean multi-line
      doc.setFillColor(255, 255, 255)
      doc.rect(MARGIN_X, cursorY - 3.5, CONTENT_WIDTH, 4.5, 'F')
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(...COLOR_NAVY)
      doc.text(cat.title, MARGIN_X, cursorY)
      cursorY += 3.8
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(...COLOR_TEXT)
      const valLines = doc.splitTextToSize(names, CONTENT_WIDTH) as string[]
      doc.text(valLines, MARGIN_X, cursorY)
      cursorY += valLines.length * 3.9 + 1.4
      void allLines
    }
  }

  // ===== PROJETOS EM DESTAQUE =====
  drawSectionHeading(t('pdf.resumeProjects'))
  for (const project of data.projects.slice(0, 4)) {
    const cleanDesc = sanitizeText(project.description)
    const shortDesc = cleanDesc.length > 220 ? `${cleanDesc.slice(0, 217)}...` : cleanDesc
    const descLines = doc.splitTextToSize(shortDesc, CONTENT_WIDTH) as string[]
    ensureSpace(12 + descLines.length * 4)

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9.5)
    doc.setTextColor(...COLOR_NAVY)
    const titleWidth = doc.getTextWidth(project.title)
    doc.text(project.title, MARGIN_X, cursorY)

    const techSummary = project.technologies.map((tech) => tech.name).slice(0, 5).join(' • ')
    if (techSummary) {
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8.2)
      doc.setTextColor(...COLOR_GOLD)
      const w = doc.getTextWidth(techSummary)
      if (titleWidth + w + 6 < CONTENT_WIDTH) {
        doc.text(techSummary, PAGE_WIDTH - MARGIN_X - w, cursorY)
      }
    }
    cursorY += 4.1

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.8)
    doc.setTextColor(...COLOR_TEXT)
    doc.text(descLines, MARGIN_X, cursorY)
    cursorY += descLines.length * 4 + 0.8

    doc.setFontSize(8)
    doc.setTextColor(...COLOR_MUTED)
    doc.text(`${SITE_URL}/projects/${project.slug_hash}`, MARGIN_X, cursorY)
    cursorY += 4.6
  }

  // ===== FORMAÇÃO ACADÊMICA =====
  drawSectionHeading(t('pdf.resumeEducation'))
  for (const edu of data.education) {
    ensureSpace(11)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9.5)
    doc.setTextColor(...COLOR_NAVY)
    doc.text(edu.title, MARGIN_X, cursorY)

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.6)
    doc.setTextColor(...COLOR_GOLD)
    const durW = doc.getTextWidth(edu.duration)
    doc.text(edu.duration, PAGE_WIDTH - MARGIN_X - durW, cursorY)
    cursorY += 4.1

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.8)
    doc.setTextColor(...COLOR_MUTED)
    doc.text(`${edu.institution} • ${edu.level} (${edu.status})`, MARGIN_X, cursorY)
    cursorY += 5.4
  }

  // ===== CERTIFICAÇÕES & CURSOS RECENTES =====
  if (data.courses.length > 0) {
    drawSectionHeading(t('pdf.resumeCourses', { count: data.courses.length }))
    const sortedCourses = data.courses
      .slice()
      .sort((a, b) => Number(b.issuer_date || 0) - Number(a.issuer_date || 0))
      .slice(0, 12)

    for (const course of sortedCourses) {
      const line = `• ${course.title} — ${course.issuer} (${course.issuer_date})`
      const wrapped = doc.splitTextToSize(line, CONTENT_WIDTH) as string[]
      ensureSpace(wrapped.length * 3.9 + 1)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8.5)
      doc.setTextColor(...COLOR_TEXT)
      doc.text(wrapped, MARGIN_X, cursorY)
      cursorY += wrapped.length * 3.9 + 0.8
    }

    ensureSpace(6)
    doc.setFont('helvetica', 'italic')
    doc.setFontSize(8)
    doc.setTextColor(...COLOR_MUTED)
    doc.text(
      t('pdf.resumeCoursesNote', { url: SITE_URL }),
      MARGIN_X,
      cursorY + 1.5
    )
  }

  // ===== RODAPÉ COM NUMERAÇÃO DE PÁGINAS =====
  const totalPages = doc.getNumberOfPages()
  const generatedAt = new Intl.DateTimeFormat(intlLocale, {
    month: '2-digit',
    year: 'numeric',
  }).format(new Date())

  for (let page = 1; page <= totalPages; page++) {
    doc.setPage(page)
    doc.setDrawColor(...COLOR_BORDER)
    doc.setLineWidth(0.3)
    doc.line(MARGIN_X, PAGE_HEIGHT - 12, PAGE_WIDTH - MARGIN_X, PAGE_HEIGHT - 12)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7.8)
    doc.setTextColor(...COLOR_MUTED)
    doc.text(
      t('pdf.resumeFooter', { name: data.profile.name, url: SITE_URL, date: generatedAt }),
      MARGIN_X,
      PAGE_HEIGHT - 7.5
    )

    const pageLabel = t('pdf.pageOf', { page, total: totalPages })
    const pageLabelWidth = doc.getTextWidth(pageLabel)
    doc.text(pageLabel, PAGE_WIDTH - MARGIN_X - pageLabelWidth, PAGE_HEIGHT - 7.5)
  }

  return doc
}

export async function downloadResumePdf(
  data: PortfolioData,
  locale: Locale = DEFAULT_LOCALE
): Promise<void> {
  const doc = await buildResumePdfDocument(data, locale)
  doc.save(translateForLocale(locale, 'pdf.resumeFileName'))
}

export async function generateResumePdfBlobUrl(
  data: PortfolioData,
  locale: Locale = DEFAULT_LOCALE
): Promise<string> {
  const doc = await buildResumePdfDocument(data, locale)
  const blob = doc.output('blob')
  return URL.createObjectURL(blob)
}
