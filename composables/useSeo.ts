import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { SITE_URL } from '~/data/fallback-data'
import { MockProjects } from '~/data/mock-projects'
import { useI18n } from '~/composables/useI18n'

export interface UseSeoOptions {
  /** Quando true, usa o título exatamente como informado sem anexar "| Rafael Leonan". */
  fullTitle?: boolean
  /** Tipo semântico Schema.org para a página atual. */
  pageType?: 'ProfilePage' | 'CollectionPage' | 'AboutPage' | 'WebPage'
}

const SEGMENT_KEYS: Record<string, string> = {
  projects: 'nav.projects',
  certifications: 'nav.certifications',
  resume: 'nav.resume',
  about: 'nav.about',
  privacy: 'nav.privacy',
  terms: 'nav.terms',
}

export const useSeo = (
  titleInput: MaybeRefOrGetter<string>,
  descriptionInput: MaybeRefOrGetter<string>,
  imageInput?: MaybeRefOrGetter<string | undefined>,
  extraJsonLd?: MaybeRefOrGetter<Record<string, unknown> | undefined>,
  options?: UseSeoOptions
) => {
  const route = useRoute()
  const { t, htmlLang, ogLocale, alternateOgLocales } = useI18n()
  const basePath = SITE_URL
  const defaultImage = `${basePath}/og-image.png`

  const rawTitle = computed(() => toValue(titleInput) || t('seo.defaultTitle'))
  const useFullTitle = Boolean(options?.fullTitle)
  const resolvedOgTitle = computed(() =>
    useFullTitle ? rawTitle.value : `${rawTitle.value} | Rafael Leonan`
  )
  const description = computed(() => toValue(descriptionInput) || t('seo.defaultDesc'))
  const image = computed(() => toValue(imageInput) || defaultImage)
  const ogImageAlt = computed(() => t('seo.ogImageAlt'))
  const keywords = computed(() => t('seo.keywords'))

  const canonicalUrl = computed(() => {
    const cleanPath = route.path === '/' ? '' : route.path.replace(/\/+$/, '')
    return `${basePath}${cleanPath}`
  })

  const siteNavigationItems = computed(() => [
    {
      name: t('nav.projects'),
      description: t('seo.navDescriptions.projects'),
      url: `${SITE_URL}/projects`,
    },
    {
      name: t('nav.certifications'),
      description: t('seo.navDescriptions.certifications'),
      url: `${SITE_URL}/certifications`,
    },
    {
      name: t('nav.resume'),
      description: t('seo.navDescriptions.resume'),
      url: `${SITE_URL}/resume`,
    },
    {
      name: t('nav.about'),
      description: t('seo.navDescriptions.about'),
      url: `${SITE_URL}/about`,
    },
  ])

  const scripts = computed(() => {
    const pathArray = route.path.split('/').filter(Boolean)
    const pageUrl = canonicalUrl.value
    const pageType = options?.pageType ?? (route.path === '/' ? 'ProfilePage' : 'WebPage')
    const currentLang = htmlLang.value

    const breadcrumbList = {
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: t('nav.home'),
          item: `${basePath}/`,
        },
        ...pathArray.map((segment, index) => {
          const isLast = index === pathArray.length - 1
          const mappedKey = SEGMENT_KEYS[segment.toLowerCase()]
          const mappedLabel = mappedKey ? t(mappedKey) : undefined
          const fallbackLabel =
            isLast && pathArray[0] === 'projects' && index > 0
              ? rawTitle.value
              : segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ')

          return {
            '@type': 'ListItem',
            position: index + 2,
            name: mappedLabel || fallbackLabel,
            item: `${basePath}/${pathArray.slice(0, index + 1).join('/')}`,
          }
        }),
      ],
    }

    const personSchema = {
      '@type': 'Person',
      '@id': `${basePath}/#person`,
      name: 'Rafael Leonan',
      jobTitle: t('seo.personJobTitle'),
      url: `${basePath}/`,
      image: `${basePath}/images/1629036542049_2.jpg`,
      description: t('seo.personDescription'),
      worksFor: {
        '@type': 'Organization',
        name: 'Fix Pay',
        url: 'https://fixpay.com.br',
      },
      alumniOf: [
        {
          '@type': 'CollegeOrUniversity',
          name: 'Unifametro',
        },
        {
          '@type': 'EducationalOrganization',
          name: 'EEEP Dona Creusa do Carmo Rocha',
        },
      ],
      knowsAbout: [
        'Full Stack Development',
        'APIs RESTful',
        'Vue.js',
        'Nuxt',
        'TypeScript',
        'Go',
        'Ruby on Rails',
        'Flutter',
        'PostgreSQL',
        'MySQL',
        'Apache Kafka',
        'AWS SQS',
        'AWS S3',
        'Docker',
        'Firebase',
      ],
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Fortaleza',
        addressRegion: 'CE',
        addressCountry: 'BR',
      },
      sameAs: [
        'https://www.linkedin.com/in/rafael-leonan',
        'https://github.com/rafaelleonan',
        'https://hub.docker.com/u/rafaelleonan',
      ],
    }

    const websiteSchema = {
      '@type': 'WebSite',
      '@id': `${basePath}/#website`,
      name: 'Rafael Leonan',
      alternateName: [t('seo.websiteAlternate'), 'rafaelleonan.com.br'],
      url: `${basePath}/`,
      description: t('seo.websiteDescription'),
      inLanguage: currentLang,
      publisher: {
        '@id': `${basePath}/#person`,
      },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${basePath}/projects?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    }

    const webPageSchema: Record<string, unknown> = {
      '@type': pageType,
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: resolvedOgTitle.value,
      description: description.value,
      inLanguage: currentLang,
      isPartOf: {
        '@id': `${basePath}/#website`,
      },
      about: {
        '@id': `${basePath}/#person`,
      },
      breadcrumb: {
        '@id': `${pageUrl}#breadcrumb`,
      },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: image.value,
      },
    }

    if (route.path === '/') {
      webPageSchema.mainEntity = {
        '@id': `${basePath}/#person`,
      }
    }

    const siteNavigationSchema = {
      '@type': 'ItemList',
      '@id': `${basePath}/#navigation`,
      name: t('seo.navigationName'),
      itemListElement: siteNavigationItems.value.map((item, index) => ({
        '@type': 'SiteNavigationElement',
        position: index + 1,
        name: item.name,
        description: item.description,
        url: item.url,
      })),
    }

    const projectsItemListSchema = {
      '@type': 'ItemList',
      '@id': `${basePath}/projects#list`,
      name: t('seo.projectsListName'),
      itemListElement: MockProjects.map((project, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: project.title,
        url: `${basePath}/projects/${project.slug_hash}`,
      })),
    }

    const mainSchemaRoutes = ['/', '/resume', '/projects', '/certifications', '/about']
    const graph: Array<Record<string, unknown>> = [webPageSchema, breadcrumbList]

    if (mainSchemaRoutes.includes(route.path)) {
      graph.push(websiteSchema, personSchema, siteNavigationSchema)
    }

    if (route.path === '/' || route.path === '/projects') {
      graph.push(projectsItemListSchema)
    }

    const list: Array<{ type: string; innerHTML: string }> = [
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': graph,
        }),
      },
    ]

    const extra = extraJsonLd ? toValue(extraJsonLd) : undefined
    if (extra) {
      list.push({ type: 'application/ld+json', innerHTML: JSON.stringify(extra) })
    }

    return list
  })

  useSeoMeta({
    title: rawTitle,
    description,
    author: 'Rafael Leonan',
    themeColor: '#1b2932',
    ogTitle: resolvedOgTitle,
    ogDescription: description,
    ogUrl: canonicalUrl,
    ogType: 'website',
    ogLocale,
    ogLocaleAlternate: alternateOgLocales,
    ogImage: image,
    ogImageSecureUrl: image,
    ogImageType: 'image/png',
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt,
    ogSiteName: 'Rafael Leonan',
    twitterCard: 'summary_large_image',
    twitterTitle: resolvedOgTitle,
    twitterDescription: description,
    twitterImage: image,
    twitterImageAlt: ogImageAlt,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    keywords,
  })

  // Fase 1: sem hreflang na mesma URL canônica (evita sinalização inválida para crawlers)
  useHead(() => ({
    htmlAttrs: {
      lang: htmlLang.value,
    },
    titleTemplate: (titleChunk?: string) => {
      if (useFullTitle && titleChunk) {
        return titleChunk
      }
      return titleChunk ? `${titleChunk} | Rafael Leonan` : t('seo.defaultTitle')
    },
    link: [
      {
        rel: 'canonical',
        href: canonicalUrl.value,
      },
    ],
    script: scripts.value,
  }))
}
