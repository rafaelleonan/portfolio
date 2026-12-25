import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { SITE_URL } from '~/data/fallback-data'
import { MockProjects } from '~/data/mock-projects'

export interface UseSeoOptions {
  /** Quando true, usa o título exatamente como informado sem anexar "| Rafael Leonan". */
  fullTitle?: boolean
  /** Tipo semântico Schema.org para a página atual. */
  pageType?: 'ProfilePage' | 'CollectionPage' | 'AboutPage' | 'WebPage'
}

const SEGMENT_LABELS: Record<string, string> = {
  projects: 'Projetos',
  certifications: 'Certificações',
  resume: 'Resumo',
  about: 'Sobre mim',
  privacy: 'Política de Privacidade',
  terms: 'Termos de Uso',
}

const SITE_NAVIGATION_ITEMS = [
  {
    name: 'Projetos',
    description:
      'Explore meus principais projetos desenvolvidos: APIs RESTful, aplicações web, mobile e soluções full stack.',
    url: `${SITE_URL}/projects`,
  },
  {
    name: 'Certificações',
    description:
      'Formações, certificações em tecnologia e especializações em desenvolvimento de software.',
    url: `${SITE_URL}/certifications`,
  },
  {
    name: 'Resumo',
    description:
      'Resumo profissional, trajetória, habilidades técnicas, Docker, AWS, bancos de dados e currículo em PDF.',
    url: `${SITE_URL}/resume`,
  },
  {
    name: 'Sobre mim',
    description:
      'Conheça minha trajetória como desenvolvedor full stack, formação acadêmica e história profissional.',
    url: `${SITE_URL}/about`,
  },
]

export const useSeo = (
  titleInput: MaybeRefOrGetter<string>,
  descriptionInput: MaybeRefOrGetter<string>,
  imageInput?: MaybeRefOrGetter<string | undefined>,
  extraJsonLd?: MaybeRefOrGetter<Record<string, unknown> | undefined>,
  options?: UseSeoOptions
) => {
  const route = useRoute()
  const basePath = SITE_URL
  const defaultImage = `${basePath}/og-image.png`

  const rawTitle = computed(() => toValue(titleInput) || 'Rafael Leonan — Desenvolvedor Full Stack')
  const useFullTitle = Boolean(options?.fullTitle)
  const resolvedOgTitle = computed(() =>
    useFullTitle ? rawTitle.value : `${rawTitle.value} | Rafael Leonan`
  )
  const description = computed(
    () =>
      toValue(descriptionInput) ||
      'Sou desenvolvedor full stack com experiência em APIs RESTful, serviços agendados (Cron Service), Webhooks, mensageria (Kafka, AWS SQS), web e mobile.'
  )
  const image = computed(() => toValue(imageInput) || defaultImage)

  const canonicalUrl = computed(() => {
    const cleanPath = route.path === '/' ? '' : route.path.replace(/\/+$/, '')
    return `${basePath}${cleanPath}`
  })

  const scripts = computed(() => {
    const pathArray = route.path.split('/').filter(Boolean)
    const pageUrl = canonicalUrl.value
    const pageType = options?.pageType ?? (route.path === '/' ? 'ProfilePage' : 'WebPage')

    const breadcrumbList = {
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Início',
          item: `${basePath}/`,
        },
        ...pathArray.map((segment, index) => {
          const isLast = index === pathArray.length - 1
          const mappedLabel = SEGMENT_LABELS[segment.toLowerCase()]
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
      jobTitle: 'Desenvolvedor Full Stack',
      url: `${basePath}/`,
      image: `${basePath}/images/1629036542049_2.jpg`,
      description:
        'Desenvolvedor Full Stack em Fortaleza, Ceará, com experiência em APIs RESTful, Cron Services, Webhooks, Kafka, AWS SQS, Vue.js, Nuxt, TypeScript, Go, Ruby on Rails, Flutter, PostgreSQL, Docker e Firebase.',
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
        'Desenvolvimento Full Stack',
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
      alternateName: ['Rafael Leonan — Desenvolvedor Full Stack', 'rafaelleonan.com.br'],
      url: `${basePath}/`,
      description:
        'Portfólio oficial de Rafael Leonan — Desenvolvedor Full Stack em Fortaleza/CE.',
      inLanguage: 'pt-BR',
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
      inLanguage: 'pt-BR',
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
      name: 'Navegação principal — Rafael Leonan',
      itemListElement: SITE_NAVIGATION_ITEMS.map((item, index) => ({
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
      name: 'Projetos de Rafael Leonan',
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
    ogLocale: 'pt_BR',
    ogImage: image,
    ogImageSecureUrl: image,
    ogImageType: 'image/png',
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: 'Rafael Leonan — Desenvolvedor Full Stack',
    ogSiteName: 'Rafael Leonan',
    twitterCard: 'summary_large_image',
    twitterTitle: resolvedOgTitle,
    twitterDescription: description,
    twitterImage: image,
    twitterImageAlt: 'Rafael Leonan — Desenvolvedor Full Stack',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    keywords:
      'Rafael Leonan, rafaelleonan.com.br, Portfólio, Projetos, Desenvolvedor Fullstack, Desenvolvedor Full Stack, Software Developer, Web Developer, Flutter, Vue.js, Nuxt, Go, Ruby, Rails, JavaScript, TypeScript, PostgreSQL, MySQL, Kafka, AWS, Docker, Firebase, Frontend, Backend',
  })

  useHead(() => ({
    htmlAttrs: {
      lang: 'pt-BR',
    },
    titleTemplate: (titleChunk?: string) => {
      if (useFullTitle && titleChunk) {
        return titleChunk
      }
      return titleChunk
        ? `${titleChunk} | Rafael Leonan`
        : 'Rafael Leonan — Desenvolvedor Full Stack | Portfólio'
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
