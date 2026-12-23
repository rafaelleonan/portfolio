import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { SITE_URL } from '~/data/fallback-data'
import { MockProjects } from '~/data/mock-projects'

export const useSeo = (
  titleInput: MaybeRefOrGetter<string>,
  descriptionInput: MaybeRefOrGetter<string>,
  imageInput?: MaybeRefOrGetter<string | undefined>,
  extraJsonLd?: MaybeRefOrGetter<Record<string, unknown> | undefined>
) => {
  const route = useRoute()
  const basePath = SITE_URL
  const defaultImage = `${basePath}/images/og-image.png`

  const title = computed(() => toValue(titleInput) || 'Portfólio de Desenvolvedor Full Stack')
  const description = computed(
    () =>
      toValue(descriptionInput) ||
      'Portfólio oficial de Rafael Leonan — Desenvolvedor Full Stack.'
  )
  const image = computed(() => toValue(imageInput) || defaultImage)

  const canonicalUrl = computed(() => {
    const cleanPath = route.path === '/' ? '' : route.path.replace(/\/+$/, '')
    return `${basePath}${cleanPath}`
  })

  const scripts = computed(() => {
    const pathArray = route.path.split('/').filter(Boolean)

    const breadcrumbList = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Início',
          item: basePath,
        },
        ...pathArray.map((segment, index) => ({
          '@type': 'ListItem',
          position: index + 2,
          name: segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' '),
          item: `${basePath}/${pathArray.slice(0, index + 1).join('/')}`,
        })),
      ],
    }

    const personSchema = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Rafael Leonan',
      jobTitle: 'Desenvolvedor Full Stack',
      url: basePath,
      image: defaultImage,
      description:
        'Desenvolvedor Full Stack em Fortaleza, Ceará, com experiência em Vue.js, TypeScript, Go, Ruby on Rails, Flutter, PostgreSQL, AWS e Firebase.',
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
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Rafael Leonan — Portfólio',
      url: basePath,
      inLanguage: 'pt-BR',
      author: {
        '@type': 'Person',
        name: 'Rafael Leonan',
      },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${basePath}/projects?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    }

    const projectsItemListSchema = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Projetos de Rafael Leonan',
      itemListElement: MockProjects.map((project, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: project.title,
        url: `${basePath}/projects/${project.slug_hash}`,
      })),
    }

    const mainSchemaRoutes = ['/', '/resume', '/projects', '/certifications', '/about']
    const list: Array<{ type: string; innerHTML: string }> = [
      { type: 'application/ld+json', innerHTML: JSON.stringify(breadcrumbList) },
    ]

    if (mainSchemaRoutes.includes(route.path)) {
      list.push({ type: 'application/ld+json', innerHTML: JSON.stringify(personSchema) })
      list.push({ type: 'application/ld+json', innerHTML: JSON.stringify(websiteSchema) })
    }

    if (route.path === '/' || route.path === '/projects') {
      list.push({
        type: 'application/ld+json',
        innerHTML: JSON.stringify(projectsItemListSchema),
      })
    }

    const extra = extraJsonLd ? toValue(extraJsonLd) : undefined
    if (extra) {
      list.push({ type: 'application/ld+json', innerHTML: JSON.stringify(extra) })
    }

    return list
  })

  useSeoMeta({
    title,
    description,
    author: 'Rafael Leonan',
    themeColor: '#1b2932',
    ogTitle: title,
    ogDescription: description,
    ogUrl: canonicalUrl,
    ogType: 'website',
    ogLocale: 'pt_BR',
    ogImage: image,
    ogSiteName: 'Rafael Leonan',
    twitterCard: 'summary_large_image',
    twitterTitle: title,
    twitterDescription: description,
    twitterImage: image,
    robots: 'index, follow, max-image-preview:large',
    keywords:
      'Rafael Leonan, rafaelleonan.com.br, Portfólio, Projetos, Desenvolvedor Fullstack, Fullstack, Software, Web Developer, Flutter, Vue.js, Nuxt, Go, Ruby, Rails, JavaScript, TypeScript, PostgreSQL, MySQL, Firebase, Frontend, Backend',
  })

  useHead(() => ({
    htmlAttrs: {
      lang: 'pt-BR',
    },
    titleTemplate: (titleChunk?: string) => {
      return titleChunk
        ? `${titleChunk} | Rafael Leonan`
        : 'Rafael Leonan - Desenvolvedor Full Stack'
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
