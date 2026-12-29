<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import { usePortfolioData } from '~/composables/usePortfolioData'
import { useSeo } from '~/composables/useSeo'

const { t } = useI18n()
const { profile, currentStackFlat, projects, courses } = usePortfolioData()

const featuredProjects = computed(() => projects.value.slice(0, 3))
const highlightedCourses = computed(() => courses.value.slice(0, 10))

useSeo(
  computed(() => t('seo.pages.home.title')),
  computed(() => t('seo.pages.home.description')),
  undefined,
  undefined,
  { fullTitle: true, pageType: 'ProfilePage' }
)
</script>

<template>
  <div class="w-100 d-flex d-flex--column d-flex--justify-center overflow--hidden">
    <section class="section ptb-5">
      <div class="about-me">
        <div v-if="profile.availableForFreelance" class="hero-badge" v-intersect="'fade-in-top'">
          <span class="hero-badge__dot" aria-hidden="true"></span>
          {{ t('home.availableBadge') }}
        </div>
        <h1 class="title-about-me" v-intersect="'fade-in-top'">{{ profile.name }}</h1>
        <span class="subtitle-about-me" v-intersect="'fade-in-top'">{{ profile.role }}</span>
        <p class="text-about-me mt-1" v-intersect="'fade-in-top'">
          {{ profile.bio }}
        </p>
        <div class="hero-actions" v-intersect="'fade-in-bottom'">
          <nuxt-link to="/projects" class="hero-cta hero-cta--primary">
            <span class="material-icons" aria-hidden="true">code</span>
            {{ t('home.ctaProjects') }}
          </nuxt-link>
          <nuxt-link to="/resume" class="hero-cta hero-cta--secondary">
            <span class="material-icons" aria-hidden="true">description</span>
            {{ t('home.ctaResume') }}
          </nuxt-link>
        </div>
      </div>
    </section>

    <section class="section ptb-4 bg-solid-blue-1">
      <div class="hard-skills">
        <div class="d-flex d-flex--justify-between d-flex--align-center">
          <h2 class="title-sm" v-intersect="'fade-in-left'">{{ t('home.hardSkillsTitle') }}</h2>
          <nuxt-link to="/about" class="section-header-link" v-intersect="'fade-in-left'">
            <span class="text--uppercase text--size-12px">{{ t('common.viewAll') }}</span>
            <span class="material-icons text--size-16px" aria-hidden="true">open_in_new</span>
          </nuxt-link>
        </div>
        <div class="list-hs">
          <div
            v-for="(line, lineKey) in currentStackFlat"
            :key="`line-${lineKey}-${line.title}`"
            class="item-hs"
            v-intersect="'fade-in-left'"
          >
            <img :src="line.src" :alt="line.title" loading="lazy" decoding="async" />
            <div class="text-hs">
              <span class="title-hs">{{ line.title }}</span>
              <br />
              <span class="subtitle-hs" :aria-label="t('home.proficiencyAria', { level: line.proficiency_level || 0 })">
                <span v-for="star in 5" :key="`star-${star}`" aria-hidden="true">
                  <span v-if="line.proficiency_level && star <= line.proficiency_level" class="material-icons">star</span>
                  <span v-else class="material-icons">star_outline</span>
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section ptb-4">
      <div class="featured-projects">
        <div class="d-flex d-flex--justify-between d-flex--align-center">
          <h2 class="title-sm" v-intersect="'fade-in-left'">{{ t('home.featuredProjectsTitle') }}</h2>
          <nuxt-link to="/projects" class="section-header-link" v-intersect="'fade-in-left'">
            <span class="text--uppercase text--size-12px">{{ t('common.viewAll') }}</span>
            <span class="material-icons text--size-16px" aria-hidden="true">open_in_new</span>
          </nuxt-link>
        </div>
        <div class="featured-projects__grid">
          <nuxt-link
            v-for="project in featuredProjects"
            :key="project.slug_hash"
            :to="`/projects/${project.slug_hash}`"
            class="featured-project-card"
            v-intersect="'fade-in-bottom'"
          >
            <div class="featured-project-card__media">
              <img
                :src="project.card_banner || project.images[0]?.src || '/images/default.png'"
                :alt="project.title"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div class="featured-project-card__body">
              <h3 class="featured-project-card__title">{{ project.title }}</h3>
              <p class="featured-project-card__desc">{{ project.description }}</p>
              <div class="featured-project-card__tags">
                <span v-for="tech in project.technologies.slice(0, 4)" :key="tech.name">
                  {{ tech.name }}
                </span>
              </div>
            </div>
          </nuxt-link>
        </div>
      </div>
    </section>

    <section class="section ptb-4 bg-solid-blue-1">
      <div class="certifications">
        <div class="d-flex d-flex--justify-between d-flex--align-center">
          <h2 class="title-sm" v-intersect="'fade-in-bottom'">{{ t('home.certificationsTitle') }}</h2>
          <nuxt-link to="/certifications" class="section-header-link" v-intersect="'fade-in-bottom'">
            <span class="text--uppercase text--size-12px">{{ t('home.viewAllCount', { count: courses.length }) }}</span>
            <span class="material-icons text--size-16px" aria-hidden="true">open_in_new</span>
          </nuxt-link>
        </div>
        <div class="list-certificates">
          <a
            v-for="cert in highlightedCourses"
            :key="cert.id"
            :href="cert.link"
            target="_blank"
            rel="noopener noreferrer"
            class="item-certificate"
            v-intersect="'fade-in-bottom'"
          >
            <img :src="cert.image" :alt="cert.title" loading="lazy" decoding="async" />
            <div class="footer-certificate">
              <span class="title-certificate">{{ cert.title }}</span>
              <b class="subtitle-certificate">{{ cert.issuer }} • {{ cert.issuer_date }}</b>
            </div>
          </a>
        </div>
      </div>
    </section>
  </div>
</template>

<style lang="scss" scoped>
@use "assets/style/homepage" as *;
</style>
