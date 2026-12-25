import { onMounted, watch } from 'vue'
import { useTheme } from '~/composables/useTheme'

const LOGO_R_PATH =
  'M1304,1263c17.07,30.52,39.1,59.71,58.55,88.85c40.13,60.13,80.67,119.99,120.99,179.99c4.95,7.38,36.46,51.26,36.46,56.16c-57.41,.56-114.83,.72-172.24,1.18c-10.98,.09-40.56,3.53-48.95-.88c-5.31-2.8-52.35-77.08-59.83-88.32c-73.94-111.03-149.04-221.33-222.38-332.76c-4.67-7.1-25.6-33.73-25.6-40.22c76.74-.35,162.8,9.82,232.75-26.56c166.42-86.56,174.68-326.74,7.04-416.81c-66.28-35.61-136.36-30.17-208.91-30.31c-76.63-.15-153.25-.24-229.88-.32c0-60.33,0-120.67,0-181c80.35-.15,160.69-.31,241.04-.37c89.6-.07,163.24-4.14,247.22,33.09c268.85,119.19,346.5,463.09,136.94,676.45c-32.95,33.54-72,59.57-113.2,81.83Z'

const LOGO_L_PATH =
  'M512,1588c0-372,0-744,0-1116c61,0,122,0,183,0c0,311.33,0,622.67,0,934c92,0,184,0,276,0c25.67,0,51.33,0,77,0c6.03,0,18.72-1.7,24,0c.36,.12,62.85,94.34,71.04,106.41c6.73,9.93,49.96,69.25,49.96,75.59c-227,0-454,0-681,0Z'

interface FaviconPalette {
  bg: string
  border: string
  markR: string
  markL: string
  themeColor: string
}

const PALETTES: Record<'light' | 'dark', FaviconPalette> = {
  light: {
    bg: '#faf7f4',
    border: '#dac8b2',
    markR: '#8e7b63',
    markL: '#1b2932',
    themeColor: '#1b2932',
  },
  dark: {
    bg: '#131d24',
    border: '#2a3c48',
    markR: '#C8AD8C',
    markL: '#e8eaeb',
    themeColor: '#131d24',
  },
}

function buildFaviconDataUri(mode: 'light' | 'dark'): string {
  const p = PALETTES[mode]
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2048 2048">` +
    `<rect x="64" y="64" width="1920" height="1920" rx="420" fill="${p.bg}" stroke="${p.border}" stroke-width="48"/>` +
    `<g transform="translate(1024 1024) scale(1.18) translate(-1024 -1024)">` +
    `<path fill="${p.markR}" d="${LOGO_R_PATH}"/>` +
    `<path fill="${p.markL}" d="${LOGO_L_PATH}"/>` +
    `</g></svg>`

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

function applyDynamicFavicon(mode: 'light' | 'dark') {
  if (typeof document === 'undefined') return

  let svgLink = document.head.querySelector<HTMLLinkElement>(
    'link[rel="icon"][type="image/svg+xml"]'
  )

  if (!svgLink) {
    svgLink = document.createElement('link')
    svgLink.rel = 'icon'
    svgLink.type = 'image/svg+xml'
    document.head.prepend(svgLink)
  }

  svgLink.href = buildFaviconDataUri(mode)

  const themeColorMeta = document.head.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"]'
  )
  if (themeColorMeta) {
    themeColorMeta.content = PALETTES[mode].themeColor
  }
}

export const useDynamicFavicon = () => {
  if (!import.meta.client) return

  const { theme } = useTheme()

  const sync = (value: string) => {
    applyDynamicFavicon(value === 'dark' ? 'dark' : 'light')
  }

  onMounted(() => {
    sync(theme.value)
  })

  watch(theme, (nextTheme) => {
    sync(nextTheme)
  })
}
