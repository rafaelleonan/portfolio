interface IntersectBindingValue {
  class?: string
  delay?: number
}

interface IntersectElement extends HTMLElement {
  __intersectObserver?: IntersectionObserver
  __intersectTimeout?: ReturnType<typeof setTimeout>
}

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive<IntersectElement, string | IntersectBindingValue>('intersect', {
    getSSRProps() {
      return {}
    },
    mounted(el, binding) {
      if (typeof window === 'undefined') return

      const value = binding.value
      const className =
        typeof value === 'string' ? value : value?.class || 'visible'
      const delay =
        typeof value === 'object' && typeof value?.delay === 'number'
          ? value.delay
          : 0

      const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
        el.classList.add(className)
        return
      }

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry && entry.isIntersecting) {
            el.__intersectTimeout = setTimeout(() => {
              el.classList.add(className)
            }, delay)
            observer.unobserve(el)
          }
        },
        { threshold: 0.1 }
      )

      el.__intersectObserver = observer
      observer.observe(el)
    },
    beforeUnmount(el) {
      if (el.__intersectTimeout) {
        clearTimeout(el.__intersectTimeout)
        delete el.__intersectTimeout
      }
      if (el.__intersectObserver) {
        el.__intersectObserver.disconnect()
        delete el.__intersectObserver
      }
    },
  })
})
