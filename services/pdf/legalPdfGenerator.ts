import type { LegalDocument } from '~/types/portfolio'
import { SITE_URL } from '~/data/fallback-data'
import { DEFAULT_LOCALE, type Locale } from '~/types/i18n'
import { translateForLocale } from '~/composables/useI18n'

const PAGE_WIDTH = 210 // A4 mm
const PAGE_HEIGHT = 297
const MARGIN_X = 16
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2
const FOOTER_MARGIN = 18

const COLOR_NAVY: [number, number, number] = [27, 41, 50]
const COLOR_GOLD: [number, number, number] = [176, 146, 108]
const COLOR_TEXT: [number, number, number] = [34, 42, 48]
const COLOR_MUTED: [number, number, number] = [95, 106, 114]
const COLOR_BORDER: [number, number, number] = [220, 224, 228]

function normalizeText(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

export async function buildLegalPdfDocument(
  legalDoc: LegalDocument,
  locale: Locale = DEFAULT_LOCALE
) {
  const t = (key: string, params?: Record<string, string | number>) =>
    translateForLocale(locale, key, params)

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

  // ===== HEADER BANNER =====
  const headerHeight = 36
  doc.setFillColor(...COLOR_NAVY)
  doc.rect(0, 0, PAGE_WIDTH, headerHeight, 'F')

  doc.setFillColor(...COLOR_GOLD)
  doc.rect(0, headerHeight - 1.5, PAGE_WIDTH, 1.5, 'F')

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.setTextColor(255, 255, 255)
  doc.text(legalDoc.title.toUpperCase(), MARGIN_X, 14)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9.5)
  doc.setTextColor(230, 217, 202)
  doc.text(legalDoc.subtitle, MARGIN_X, 21)

  doc.setFontSize(8.5)
  doc.setTextColor(232, 234, 235)
  const metaLine = t('pdf.legalMeta', {
    version: legalDoc.version,
    updatedAt: legalDoc.updatedAt,
    effectiveDate: legalDoc.effectiveDate,
    url: SITE_URL,
    slug: legalDoc.slug,
  })
  const metaWrapped = doc.splitTextToSize(metaLine, CONTENT_WIDTH) as string[]
  doc.text(metaWrapped[0] ?? metaLine, MARGIN_X, 29.5)

  cursorY = headerHeight + 9

  // ===== RESUMO EXECUTIVO =====
  const summaryLines = doc.splitTextToSize(normalizeText(legalDoc.summary), CONTENT_WIDTH - 8) as string[]
  const summaryHeight = summaryLines.length * 4.5 + 8
  ensureSpace(summaryHeight)

  doc.setFillColor(246, 244, 240)
  doc.setDrawColor(...COLOR_GOLD)
  doc.setLineWidth(0.4)
  doc.roundedRect(MARGIN_X, cursorY - 3, CONTENT_WIDTH, summaryHeight, 2, 2, 'FD')

  doc.setFont('helvetica', 'italic')
  doc.setFontSize(9.2)
  doc.setTextColor(...COLOR_TEXT)
  doc.text(summaryLines, MARGIN_X + 4, cursorY + 2)
  cursorY += summaryHeight + 6

  // ===== SEÇÕES =====
  for (const section of legalDoc.sections) {
    ensureSpace(16)

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.setTextColor(...COLOR_NAVY)
    doc.text(section.heading, MARGIN_X, cursorY)
    cursorY += 2
    doc.setDrawColor(...COLOR_GOLD)
    doc.setLineWidth(0.5)
    doc.line(MARGIN_X, cursorY, MARGIN_X + CONTENT_WIDTH, cursorY)
    cursorY += 5

    for (const paragraph of section.paragraphs) {
      const wrapped = doc.splitTextToSize(normalizeText(paragraph), CONTENT_WIDTH) as string[]
      ensureSpace(wrapped.length * 4.6 + 2)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9.5)
      doc.setTextColor(...COLOR_TEXT)
      doc.text(wrapped, MARGIN_X, cursorY)
      cursorY += wrapped.length * 4.6 + 2.2
    }

    if (section.items && section.items.length > 0) {
      for (const item of section.items) {
        const wrappedItem = doc.splitTextToSize(
          `• ${normalizeText(item)}`,
          CONTENT_WIDTH - 4
        ) as string[]
        ensureSpace(wrappedItem.length * 4.4 + 1.5)
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(9.2)
        doc.setTextColor(...COLOR_TEXT)
        doc.text(wrappedItem, MARGIN_X + 3, cursorY)
        cursorY += wrappedItem.length * 4.4 + 1.4
      }
      cursorY += 1.5
    }

    cursorY += 3
  }

  // ===== RODAPÉ COM NUMERAÇÃO DE PÁGINAS =====
  const totalPages = doc.getNumberOfPages()
  for (let page = 1; page <= totalPages; page++) {
    doc.setPage(page)
    doc.setDrawColor(...COLOR_BORDER)
    doc.setLineWidth(0.3)
    doc.line(MARGIN_X, PAGE_HEIGHT - 13, PAGE_WIDTH - MARGIN_X, PAGE_HEIGHT - 13)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7.8)
    doc.setTextColor(...COLOR_MUTED)
    doc.text(
      t('pdf.legalFooter', {
        title: legalDoc.title,
        version: legalDoc.version,
        updatedAt: legalDoc.updatedAt,
        url: SITE_URL,
      }),
      MARGIN_X,
      PAGE_HEIGHT - 8
    )

    const pageLabel = t('pdf.pageOf', { page, total: totalPages })
    const pageLabelWidth = doc.getTextWidth(pageLabel)
    doc.text(pageLabel, PAGE_WIDTH - MARGIN_X - pageLabelWidth, PAGE_HEIGHT - 8)
  }

  return doc
}

export async function downloadLegalPdf(
  legalDoc: LegalDocument,
  locale: Locale = DEFAULT_LOCALE
): Promise<void> {
  const doc = await buildLegalPdfDocument(legalDoc, locale)
  const fileName =
    legalDoc.slug === 'privacy'
      ? translateForLocale(locale, 'pdf.privacyFileName', { version: legalDoc.version })
      : translateForLocale(locale, 'pdf.termsFileName', { version: legalDoc.version })
  doc.save(fileName)
}

export async function generateLegalPdfBlobUrl(
  legalDoc: LegalDocument,
  locale: Locale = DEFAULT_LOCALE
): Promise<string> {
  const doc = await buildLegalPdfDocument(legalDoc, locale)
  const blob = doc.output('blob')
  return URL.createObjectURL(blob)
}
