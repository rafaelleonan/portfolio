<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useNotifications } from '~/composables/useNotifications'
import { usePortfolioData } from '~/composables/usePortfolioData'
import { useSeo } from '~/composables/useSeo'
import { SITE_URL } from '~/data/fallback-data'
import {
  downloadResumePdf,
  generateResumePdfBlobUrl,
} from '~/services/pdf/resumePdfGenerator'

const {
  data,
  profile,
  experiences,
  education,
  technologies,
  projects,
  courses,
  source,
  isLoading,
  refreshPortfolioData,
} = usePortfolioData()

const { addNotification } = useNotifications()
const isGeneratingPdf = ref(false)

const sourceLabel = computed(() => {
  if (source.value === 'firestore') return 'Dados sincronizados em tempo real (Firestore)'
  if (source.value === 'cache') return 'Dados em cache local (Firestore)'
  return 'Dados locais atualizados (modo offline/fallback)'
})

const sortedRecentCourses = computed(() =>
  courses.value
    .slice()
    .sort((a, b) => Number(b.issuer_date || 0) - Number(a.issuer_date || 0))
    .slice(0, 12)
)

const handleDownloadPdf = async () => {
  if (isGeneratingPdf.value) return
  isGeneratingPdf.value = true
  try {
    await downloadResumePdf(data.value)
    addNotification('Currículo em PDF gerado e baixado com sucesso!', 'success', 5000)
  } catch {
    addNotification('Não foi possível gerar o PDF neste momento.', 'error', 6000)
  } finally {
    isGeneratingPdf.value = false
  }
}

const handlePreviewPdf = async () => {
  if (isGeneratingPdf.value) return
  isGeneratingPdf.value = true
  try {
    const blobUrl = await generateResumePdfBlobUrl(data.value)
    window.open(blobUrl, '_blank', 'noopener,noreferrer')
    setTimeout(() => URL.revokeObjectURL(blobUrl), 60000)
  } catch {
    addNotification('Não foi possível abrir a pré-visualização do PDF.', 'error', 6000)
  } finally {
    isGeneratingPdf.value = false
  }
}

const handleRefreshData = async () => {
  await refreshPortfolioData()
  addNotification('Dados do currículo atualizados!', 'info', 3500)
}

useSeo(
  'Resumo',
  'Resumo profissional, trajetória, experiências, habilidades técnicas em Docker, AWS, PostgreSQL, Go, Vue.js, Flutter e currículo atualizado em PDF.',
  undefined,
  undefined,
  { pageType: 'WebPage' }
)
</script>

<template>
  <section class="section resume-page">
    <div class="resume-toolbar">
      <div class="resume-toolbar__meta">
        <span class="resume-toolbar__badge">
          <span class="material-icons" aria-hidden="true">sync</span>
          {{ sourceLabel }}
        </span>
      </div>
      <div class="resume-toolbar__actions">
        <button
          type="button"
          class="resume-btn resume-btn--primary"
          :disabled="isGeneratingPdf"
          @click="handleDownloadPdf"
        >
          <span class="material-icons" aria-hidden="true">download</span>
          <span>{{ isGeneratingPdf ? 'Gerando PDF...' : 'Baixar Currículo (PDF)' }}</span>
        </button>
        <button
          type="button"
          class="resume-btn"
          :disabled="isGeneratingPdf"
          @click="handlePreviewPdf"
        >
          <span class="material-icons" aria-hidden="true">visibility</span>
          <span>Visualizar PDF</span>
        </button>
        <button
          type="button"
          class="resume-btn"
          :disabled="isLoading"
          title="Recarregar dados do Firestore"
          @click="handleRefreshData"
        >
          <span class="material-icons" aria-hidden="true">refresh</span>
          <span>Atualizar</span>
        </button>
      </div>
    </div>

    <article class="resume-sheet">
      <header class="resume-sheet__header">
        <div>
          <h1 class="resume-sheet__name">{{ profile.name }}</h1>
          <p class="resume-sheet__role">{{ profile.role }}</p>
        </div>
        <ul class="resume-sheet__contacts">
          <li>
            <span class="material-icons" aria-hidden="true">mail</span>
            <a :href="`mailto:${profile.email}`">{{ profile.email }}</a>
          </li>
          <li>
            <span class="material-icons" aria-hidden="true">call</span>
            <a :href="`tel:${profile.phoneRaw}`">{{ profile.phone }}</a>
          </li>
          <li>
            <span class="material-icons" aria-hidden="true">location_on</span>
            <span>{{ profile.location }}</span>
          </li>
          <li>
            <span class="material-icons" aria-hidden="true">language</span>
            <a :href="profile.website || SITE_URL" target="_blank" rel="noopener noreferrer">
              {{ (profile.website || SITE_URL).replace('https://', '') }}
            </a>
          </li>
        </ul>
      </header>

      <div class="resume-sheet__body">
        <section class="resume-block">
          <h2 class="resume-block__title">Resumo Profissional</h2>
          <p class="resume-block__text">{{ profile.resumeSummary || profile.bio }}</p>
        </section>

        <section class="resume-block">
          <h2 class="resume-block__title">Experiência Profissional</h2>
          <div class="resume-list">
            <div v-for="exp in experiences" :key="exp.id" class="resume-item">
              <div class="resume-item__header">
                <div>
                  <h3 class="resume-item__title">{{ exp.role }}</h3>
                  <span class="resume-item__subtitle">
                    {{ exp.company }}
                    <template v-if="exp.location"> • {{ exp.location }}</template>
                  </span>
                </div>
                <span class="resume-item__period">{{ exp.period }}</span>
              </div>
              <p class="resume-block__text">{{ exp.summary }}</p>
              <ul v-if="exp.highlights.length > 0" class="resume-item__bullets">
                <li v-for="(item, idx) in exp.highlights" :key="idx">{{ item }}</li>
              </ul>
              <div v-if="exp.technologies.length > 0" class="resume-pills">
                <span v-for="tech in exp.technologies" :key="tech">{{ tech }}</span>
              </div>
            </div>
          </div>
        </section>

        <section class="resume-block">
          <h2 class="resume-block__title">Habilidades Técnicas</h2>
          <div class="resume-skills-grid">
            <div v-for="cat in technologies.slice(0, 6)" :key="cat.title" class="resume-skill-group">
              <h3>{{ cat.title }}</h3>
              <p>{{ cat.badges.map((b) => b.title).join(', ') }}</p>
            </div>
          </div>
        </section>

        <section class="resume-block">
          <h2 class="resume-block__title">Projetos em Destaque</h2>
          <div class="resume-projects-grid">
            <nuxt-link
              v-for="project in projects.slice(0, 4)"
              :key="project.slug_hash"
              :to="`/projects/${project.slug_hash}`"
              class="resume-project-card"
            >
              <h3>{{ project.title }}</h3>
              <p>{{ project.description }}</p>
              <div class="resume-pills">
                <span v-for="tech in project.technologies.slice(0, 4)" :key="tech.name">
                  {{ tech.name }}
                </span>
              </div>
            </nuxt-link>
          </div>
        </section>

        <section class="resume-block">
          <h2 class="resume-block__title">Formação Acadêmica</h2>
          <div class="resume-list">
            <div v-for="edu in education" :key="edu.id" class="resume-item resume-item--compact">
              <div class="resume-item__header">
                <div>
                  <h3 class="resume-item__title">{{ edu.title }}</h3>
                  <span class="resume-item__subtitle">
                    {{ edu.institution }} • {{ edu.level }} ({{ edu.status }})
                  </span>
                </div>
                <span class="resume-item__period">{{ edu.duration }}</span>
              </div>
            </div>
          </div>
        </section>

        <section class="resume-block">
          <div class="resume-block__header">
            <h2 class="resume-block__title">Certificações Recentes ({{ courses.length }} no total)</h2>
            <nuxt-link to="/certifications" class="resume-block__more">Ver todas →</nuxt-link>
          </div>
          <ul class="resume-courses-list">
            <li v-for="course in sortedRecentCourses" :key="course.id">
              <a :href="course.link" target="_blank" rel="noopener noreferrer">
                <strong>{{ course.title }}</strong> — {{ course.issuer }} ({{ course.issuer_date }})
              </a>
            </li>
          </ul>
        </section>
      </div>
    </article>
  </section>
</template>

<style lang="scss">
@use "assets/style/resume" as *;
</style>
