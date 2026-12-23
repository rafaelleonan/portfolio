// https://nuxt.com/docs/api/configuration/nuxt-config
import { process } from 'std-env'
import { MockProjects } from './data/mock-projects'
import { MockCertificates } from './data/mock-certificates'
import { MockTechnologies } from './data/mock-homepage'

const SITE_URL = 'https://rafaelleonan.com.br'
const GA_ID = (process.env.NUXT_PUBLIC_GA_ID || '').trim()

export default defineNuxtConfig({
  srcDir: '',
  ssr: true,
  css: ['material-icons/iconfont/material-icons.css'],
  modules: ['nuxt-gtag', '@nuxtjs/sitemap', '@nuxtjs/color-mode'],
  runtimeConfig: {
    public: {
      siteUrl: SITE_URL,
      gaId: GA_ID,
      firebaseApiKey:
        process.env.NUXT_PUBLIC_FIREBASE_API_KEY || process.env.VITE_FIREBASE_API_KEY || '',
      firebaseAuthDomain:
        process.env.NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN ||
        process.env.VITE_FIREBASE_AUTH_DOMAIN ||
        '',
      firebaseProjectId:
        process.env.NUXT_PUBLIC_FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || '',
      firebaseStorageBucket:
        process.env.NUXT_PUBLIC_FIREBASE_STORAGE_BUCKET ||
        process.env.VITE_FIREBASE_STORAGE_BUCKET ||
        '',
      firebaseMessagingSenderId:
        process.env.NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ||
        process.env.VITE_FIREBASE_MESSAGING_SENDER_ID ||
        '',
      firebaseAppId:
        process.env.NUXT_PUBLIC_FIREBASE_APP_ID || process.env.VITE_FIREBASE_APP_ID || '',
    },
  },
  gtag: {
    enabled: true,
    id: GA_ID,
    loadingStrategy: 'defer',
    config: {
      anonymize_ip: true,
    },
    initCommands: [
      [
        'consent',
        'default',
        {
          analytics_storage: 'denied',
          ad_storage: 'denied',
          ad_user_data: 'denied',
          ad_personalization: 'denied',
          wait_for_update: 500,
        },
      ],
    ],
  },
  compatibilityDate: '2024-04-03',
  devtools: { enabled: true },
  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          api: 'modern-compiler',
        },
      },
    },
  },
  app: {
    head: {
      htmlAttrs: {
        lang: 'pt-BR',
      },
      titleTemplate: '%s | Rafael Leonan',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'author', content: 'Rafael Leonan' },
        { name: 'theme-color', content: '#1b2932' },
        {
          name: 'keywords',
          content:
            'Rafael Leonan, rafaelleonan.com.br, Portfólio, Projetos, Desenvolvedor Fullstack, Fullstack, Software, Web Developer, Flutter, Vue.js, Nuxt, Go, Ruby, Rails, JavaScript, TypeScript, PostgreSQL, MySQL, Firebase, Frontend, Backend',
        },
        { name: 'robots', content: 'index, follow, max-image-preview:large' },
        {
          name: 'description',
          content:
            'Portfólio oficial de Rafael Leonan — Desenvolvedor Full Stack especialista em Vue.js, TypeScript, Go, Ruby on Rails, Flutter e Firebase.',
        },
        { property: 'og:title', content: 'Portfólio - Rafael Leonan' },
        {
          property: 'og:description',
          content: 'Portfólio oficial de Rafael Leonan — Desenvolvedor Full Stack.',
        },
        { property: 'og:type', content: 'website' },
        { property: 'og:locale', content: 'pt_BR' },
        { property: 'og:url', content: SITE_URL },
        {
          property: 'og:image',
          content: `${SITE_URL}/images/og-image.png`,
        },
        { property: 'og:site_name', content: 'Rafael Leonan' },
        { name: 'twitter:card', content: 'summary_large_image' },
        {
          name: 'twitter:title',
          content: 'Portfólio de Desenvolvedor - Rafael Leonan',
        },
        {
          name: 'twitter:description',
          content: 'Portfólio oficial de Rafael Leonan — Desenvolvedor Full Stack.',
        },
        {
          name: 'twitter:image',
          content: `${SITE_URL}/images/og-image.png`,
        },
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: '/favicon.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&family=Fira+Code:wght@300..700&display=swap',
        },
      ],
      script: [
        {
          innerHTML:
            "(function(){try{if(!sessionStorage.getItem('rl_splash_seen_v1')){document.documentElement.classList.add('splash-pending')}}catch(e){}})()",
          tagPosition: 'head',
        },
      ],
    },
    pageTransition: { name: 'page', mode: 'out-in' },
  },
  site: {
    url: SITE_URL,
  },
  sitemap: {
    exclude: ['/bitcoin', '/policy-and-privacy'],
    urls: async () => {
      const formatImage = (loc: string | undefined, title: string, caption?: string) => ({
        loc: loc || '',
        title: title || 'Imagem - Rafael Leonan',
        caption: caption || title || 'Desenvolvedor Full Stack',
      })

      const allProjectBanners = MockProjects.filter((p) => p.card_banner).map((p) =>
        formatImage(p.card_banner, p.title, `Projeto: ${p.title}`)
      )

      const homeImages = [
        ...MockCertificates.map((c) => formatImage(c.image, c.title)),
        ...MockTechnologies.flatMap((cat) =>
          cat.badges.filter((b) => b.current === true).map((b) => formatImage(b.src, b.title))
        ),
      ]

      const aboutImages = MockTechnologies.flatMap((cat) =>
        cat.badges.map((b) => formatImage(b.src, b.title))
      )

      const certImages = MockCertificates.map((c) =>
        formatImage(c.image, c.title, `Certificado emitido por ${c.issuer}`)
      )

      const projectRoutes = MockProjects.map((project) => {
        const projectImages = []
        if (project.card_banner) {
          projectImages.push(formatImage(project.card_banner, project.title))
        }
        if (project.images) {
          project.images.forEach((img) => {
            projectImages.push(formatImage(img.src, img.alt || project.title))
          })
        }

        return {
          loc: `/projects/${project.slug_hash}`,
          lastmod: project.updated_at ? new Date(project.updated_at) : new Date(),
          images: projectImages,
        }
      })

      const staticRoutes = [
        { loc: '/', lastmod: new Date(), images: homeImages },
        { loc: '/about', lastmod: new Date(), images: aboutImages },
        { loc: '/certifications', lastmod: new Date(), images: certImages },
        { loc: '/resume', lastmod: new Date(), images: [] },
        { loc: '/projects', lastmod: new Date(), images: allProjectBanners },
        { loc: '/privacy', lastmod: new Date(), images: [] },
        { loc: '/terms', lastmod: new Date(), images: [] },
      ]

      return [...staticRoutes, ...projectRoutes].map((route) => {
        const images = (route.images || []).map((img) => {
          let finalLoc = img.loc
          if (finalLoc && !finalLoc.startsWith('http')) {
            const separator = finalLoc.startsWith('/') ? '' : '/'
            finalLoc = `${SITE_URL}${separator}${finalLoc}`
          }
          return {
            ...img,
            loc: finalLoc,
          }
        })

        return {
          ...route,
          images: images.length > 0 ? images : undefined,
        }
      })
    },
  },
  nitro: {
    prerender: {
      crawlLinks: true,
      failOnError: false,
      routes: [
        '/',
        '/about',
        '/certifications',
        '/projects',
        '/resume',
        '/privacy',
        '/terms',
        ...MockProjects.map((project) => `/projects/${project.slug_hash}`),
      ],
    },
  },
  colorMode: {
    preference: 'system',
    fallback: 'light',
    dataValue: 'theme',
    classSuffix: '',
  },
})
