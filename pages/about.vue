<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import Modal from '~/components/Modal.vue'
import { useConsent } from '~/composables/useConsent'
import { useFirebase } from '~/composables/useFirebase'
import { useModal } from '~/composables/useModal'
import { useNotifications } from '~/composables/useNotifications'
import { useOptionsImage } from '~/composables/useOptionsImage'
import { usePortfolioData } from '~/composables/usePortfolioData'
import { useSeo } from '~/composables/useSeo'
import {
  fetchSoftSkillFeedbacks,
  submitContactMessage,
  submitSoftSkillFeedback,
} from '~/services/firebase/portfolioService'
import type { SoftSkill, SoftSkillFeedback } from '~/types/portfolio'

const { db, auth } = useFirebase()
const {
  hasFeedbackConsent,
  canSubmitForms,
  acceptFeedbackConsent,
  openConsentSettings,
} = useConsent()
const { openModal, closeModal } = useModal()
const useOptImage = useOptionsImage()
const { addNotification } = useNotifications()
const {
  profile,
  education,
  experiences,
  currentStackByCategory,
  technologies,
  trajectories,
  softSkills,
} = usePortfolioData()

const loadingSoftSkills = ref(false)
const sendingForm = ref(false)
const sendingFormSoftSkill = ref(false)
const modalChoiceView = ref<'choice' | 'form_feedback' | 'view_feedbacks'>('choice')
const formName = ref('')
const formCargo = ref('')
const formContact = ref('')
const formDescription = ref('')
const hoverRating = ref(0)
const selectedRating = ref(0)
const selectedSoftSkill = ref<SoftSkill | null>(null)
const softSkillFeedbacks = ref<SoftSkillFeedback[]>([])
const feedbacksBySoftSkill = ref<SoftSkillFeedback[]>([])

const copyText = async (message: string, label: string) => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(message)
    } else {
      const tempInput = document.createElement('textarea')
      tempInput.value = message
      tempInput.style.position = 'fixed'
      tempInput.style.opacity = '0'
      document.body.appendChild(tempInput)
      tempInput.select()
      document.execCommand('copy')
      document.body.removeChild(tempInput)
    }
    addNotification(`${label} copiado para a área de transferência!`, 'success', 5000)
  } catch {
    addNotification(`Não foi possível copiar ${label}.`, 'error', 5000)
  }
}

const callPhone = () => window.open(`tel:${profile.value.phoneRaw}`, '_blank', 'noopener,noreferrer')
const sendWhatsapp = () =>
  window.open(`https://wa.me/${profile.value.phoneRaw.replace('+', '')}`, '_blank', 'noopener,noreferrer')
const sendEmail = () => window.open(`mailto:${profile.value.email}`, '_blank', 'noopener,noreferrer')

const getClientTelemetry = async () => {
  let userIP = 'Não disponível'
  let dataIP: Record<string, unknown> | string = 'Não disponível'

  try {
    const response = await fetch('https://api.ipify.org?format=json')
    const data = (await response.json()) as { ip?: string }
    if (data?.ip) {
      userIP = data.ip
      dataIP = data
    }
  } catch {
    // ignore ip lookup failure
  }

  const userAgent = navigator.userAgent
  let browser = userAgent
  if (userAgent.includes('Chrome')) browser = 'Google Chrome'
  else if (userAgent.includes('Firefox')) browser = 'Mozilla Firefox'
  else if (userAgent.includes('Safari')) browser = 'Apple Safari'
  else if (userAgent.includes('Edge')) browser = 'Microsoft Edge'

  let so = userAgent
  if (userAgent.includes('Windows')) so = 'Windows'
  else if (userAgent.includes('Macintosh') || userAgent.includes('Mac OS X')) so = 'MacOS'
  else if (userAgent.includes('Linux')) so = 'Linux'
  else if (userAgent.includes('Android')) so = 'Android'
  else if (userAgent.includes('iOS')) so = 'iOS'

  const deviceType: 'Mobile' | 'Desktop' =
    window.matchMedia('(pointer:coarse)').matches || window.matchMedia('(hover:none)').matches
      ? 'Mobile'
      : 'Desktop'

  return {
    userIP,
    dataIP,
    userAgent,
    browser,
    so,
    deviceType,
    language: navigator.language,
    uid: auth?.currentUser?.uid ?? null,
  }
}

const clearForm = () => {
  formName.value = ''
  formCargo.value = ''
  formContact.value = ''
  formDescription.value = ''
  selectedRating.value = 0
}

const openModalContact = () => {
  clearForm()
  openModal('modal-contact-form')
}

const closeModalContact = () => {
  closeModal()
  clearForm()
}

const handleAuthorizeFormCookies = () => {
  acceptFeedbackConsent()
  addNotification(
    'Cookies de formulários e feedbacks autorizados! Agora você já pode enviar.',
    'success',
    5000
  )
}

const handleOpenPrivacyBanner = () => {
  closeModal()
  openConsentSettings()
}

const sendMessage = async () => {
  // Guarda de segurança: valida novamente no submit mesmo se o disabled for removido via DevTools
  if (!canSubmitForms()) {
    addNotification(
      'Envio bloqueado: autorize os cookies de formulários nas preferências de privacidade antes de enviar sua mensagem.',
      'warning',
      8000
    )
    return
  }

  if (!formName.value.trim()) {
    addNotification('Informe o campo de nome!', 'error', 5000)
    return
  }

  if (!formContact.value.trim()) {
    addNotification('Informe o campo de contato!', 'error', 5000)
    return
  }

  if (!formDescription.value.trim()) {
    addNotification('Informe o campo de motivo!', 'error', 5000)
    return
  }

  sendingForm.value = true
  try {
    const telemetry = await getClientTelemetry()
    await submitContactMessage(db, {
      name: formName.value.trim(),
      contact: formContact.value.trim(),
      message: formDescription.value.trim(),
      sendingIn: new Date(),
      ...telemetry,
    })

    addNotification('Mensagem recebida com sucesso!', 'success', 8000)
    closeModalContact()
  } catch {
    addNotification(
      'Serviço de envio indisponível no momento. Você pode entrar em contato direto por e-mail ou WhatsApp.',
      'warning',
      9000
    )
  } finally {
    sendingForm.value = false
  }
}

const trackAccordionToggle = (event: Event, accordion: string) => {
  const input = event.target as HTMLInputElement | null
  if (!input) return
  try {
    useTrackEvent(`view_accordion_${accordion}`, {
      event_label: `Visualizar seção: ${accordion}`,
      event_value: input.checked,
    })
  } catch {
    // gtag opcional
  }
}

const viewDetails = (choice: 'choice' | 'form_feedback' | 'view_feedbacks' = 'choice') => {
  clearForm()
  modalChoiceView.value = choice
}

const openModalSoftSkillsAndFeedbacks = (skill: SoftSkill) => {
  selectedSoftSkill.value = skill
  feedbacksBySoftSkill.value = softSkillFeedbacks.value.filter(
    (feed) => feed.soft_skill_id === skill.id
  )
  modalChoiceView.value = 'choice'
  clearForm()
  openModal('modal-soft-skill')
}

const closeModalSoftSkillsAndFeedbacks = () => {
  closeModal()
  modalChoiceView.value = 'choice'
  clearForm()
}

const getStarValue = (event: MouseEvent, starIndex: number): number => {
  const target = event.currentTarget as HTMLElement | null
  if (!target) return starIndex
  const width = target.offsetWidth || 1
  const isHalf = event.offsetX < width / 2
  return isHalf ? starIndex - 0.5 : starIndex
}

const handleMouseMove = (event: MouseEvent, starIndex: number) => {
  hoverRating.value = getStarValue(event, starIndex)
}

const getStarIcon = (starIndex: number): string => {
  const value = hoverRating.value || selectedRating.value
  if (starIndex <= Math.floor(value)) return 'star'
  if (starIndex - 0.5 === value) return 'star_half'
  return 'star_outline'
}

const loadFeedbacks = async () => {
  softSkillFeedbacks.value = await fetchSoftSkillFeedbacks(db)
}

const sendFeedbackSoftSkill = async () => {
  // Guarda de segurança: valida novamente no submit mesmo se o disabled for removido via DevTools
  if (!canSubmitForms()) {
    addNotification(
      'Envio bloqueado: autorize os cookies de formulários nas preferências de privacidade antes de enviar seu feedback.',
      'warning',
      8000
    )
    return
  }

  if (!formName.value.trim()) {
    addNotification('Informe o campo de nome!', 'error', 5000)
    return
  }

  if (!formContact.value.trim()) {
    addNotification('Informe o campo de contato!', 'error', 5000)
    return
  }

  if (!selectedSoftSkill.value) return

  sendingFormSoftSkill.value = true
  try {
    const telemetry = await getClientTelemetry()
    await submitSoftSkillFeedback(db, {
      name: formName.value.trim(),
      cargo: formCargo.value.trim(),
      contact: formContact.value.trim(),
      feedback: formDescription.value.trim(),
      levelSelected: selectedRating.value,
      labelFeedback: selectedSoftSkill.value.label,
      softSkillId: selectedSoftSkill.value.id,
      sendingIn: new Date(),
      ...telemetry,
    })

    await loadFeedbacks()
    addNotification('Feedback recebido com sucesso!', 'success', 8000)
    closeModalSoftSkillsAndFeedbacks()
  } catch {
    addNotification(
      'Não foi possível enviar o feedback no momento. Tente novamente mais tarde.',
      'warning',
      9000
    )
  } finally {
    sendingFormSoftSkill.value = false
  }
}

onMounted(async () => {
  loadingSoftSkills.value = true
  try {
    await loadFeedbacks()
  } finally {
    loadingSoftSkills.value = false
  }
})

useSeo(
  'Sobre mim',
  'Conheça minha trajetória como desenvolvedor full stack, formação acadêmica na Unifametro, experiência na Fix Pay e stack técnica completa.',
  undefined,
  undefined,
  { pageType: 'AboutPage' }
)
</script>

<template>
  <div class="w-100 d-flex d-flex--column d-flex--justify-center overflow--hidden">
    <section class="section">
      <div class="about-me">
        <div class="header-about-me">
          <img :src="profile.photoUrl" :alt="`Foto de ${profile.name}`" v-intersect="'fade-in-left'" />
          <div class="d-flex d-flex--column d-flex--justify-center d-flex--gap-8px" v-intersect="'fade-in-left'">
            <h1 class="title-about-me">{{ profile.name }}</h1>
            <span class="subtitle-about-me">{{ profile.role }}</span>
          </div>
        </div>

        <div class="contacts" v-intersect="{ class: 'fade-in-left', delay: 100 }">
          <div class="item-contact" tabindex="0">
            <span class="material-icons" aria-hidden="true">call</span>
            <span>{{ profile.phone }}</span>
            <ul class="item-options">
              <li class="item-option" @click="copyText(profile.phone, 'Celular')">
                <span class="material-icons" aria-hidden="true">content_copy</span>
                COPIAR
              </li>
              <li class="item-option" @click="callPhone">
                <span class="material-icons" aria-hidden="true">phone_in_talk</span>
                LIGAR
              </li>
              <li class="item-option" @click="sendWhatsapp">
                <span class="material-icons" aria-hidden="true">sms</span>
                MSG. WHATSAPP
              </li>
            </ul>
          </div>

          <div class="item-contact" tabindex="0">
            <span class="material-icons" aria-hidden="true">alternate_email</span>
            <span>{{ profile.email }}</span>
            <ul class="item-options">
              <li class="item-option" @click="copyText(profile.email, 'E-mail')">
                <span class="material-icons" aria-hidden="true">content_copy</span>
                COPIAR
              </li>
              <li class="item-option" @click="sendEmail">
                <span class="material-icons" aria-hidden="true">send</span>
                MENSAGEM
              </li>
            </ul>
          </div>

          <a
            v-for="link in profile.links.filter((l) => l.type === 'social')"
            :key="link.id"
            class="item-contact link"
            :href="link.url"
            rel="noopener noreferrer"
            target="_blank"
          >
            <span>{{ link.label }}</span>
            <span class="material-icons" aria-hidden="true">open_in_new</span>
          </a>
        </div>

        <p class="text-about-me mt-2" v-intersect="{ class: 'fade-in-left', delay: 100 }">
          Sou desenvolvedor full stack com experiência em desenvolvimento de aplicações back-end:
          <b class="text--weight-700">APIs RESTful</b>,
          <b class="text--weight-700">serviços agendados (Cron Service)</b>,
          <b class="text--weight-700">Webhooks</b> e serviços de mensageria
          <b class="text--weight-700">Kafka</b> e <b class="text--weight-700">AWS SQS</b>, além de
          aplicações front-end mobile, web e desktop. Tenho conhecimento em armazenamento e leitura
          de dados com AWS S3 e Firebase Firestore, além de bancos de dados relacionais como
          <b class="text--weight-700">MySQL</b> e <b class="text--weight-700">PostgreSQL</b>.
          Possuo experiência com <b class="text--weight-700">Firebase Authentication</b>,
          <b class="text--weight-700">Storage</b> e
          <b class="text--weight-700">Docker/Docker Compose</b> em projetos pessoais.
        </p>
      </div>
    </section>

    <section class="section bg-solid-blue-1" v-intersect="{ class: 'fade-in-left', delay: 0 }">
      <div class="accordion">
        <div class="accordion__item">
          <input
            id="accordion-experiences"
            type="checkbox"
            checked
            class="accordion__input"
            @change="trackAccordionToggle($event, 'experiences')"
          />
          <label for="accordion-experiences" class="accordion__label">
            <span class="title-sm">EXPERIÊNCIA PROFISSIONAL</span>
            <span class="material-icons title-sm" aria-hidden="true">keyboard_arrow_down</span>
          </label>
          <div class="accordion__content">
            <div class="experiences-grid">
              <article v-for="exp in experiences" :key="exp.id" class="experience-card">
                <div class="experience-card__header">
                  <div>
                    <h3 class="experience-card__role">{{ exp.role }}</h3>
                    <span class="experience-card__company">{{ exp.company }}</span>
                  </div>
                  <span class="experience-card__period">{{ exp.period }}</span>
                </div>
                <p class="experience-card__summary">{{ exp.summary }}</p>
                <ul v-if="exp.highlights.length > 0" class="experience-card__highlights">
                  <li v-for="(item, idx) in exp.highlights" :key="idx">{{ item }}</li>
                </ul>
                <div v-if="exp.technologies.length > 0" class="experience-card__tags">
                  <span v-for="tech in exp.technologies" :key="tech">{{ tech }}</span>
                </div>
              </article>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section" v-intersect="{ class: 'fade-in-left', delay: 50 }">
      <div class="accordion">
        <div class="accordion__item">
          <input
            id="accordion-formacao"
            type="checkbox"
            class="accordion__input"
            @change="trackAccordionToggle($event, 'academic')"
          />
          <label for="accordion-formacao" class="accordion__label">
            <span class="title-sm">FORMAÇÃO</span>
            <span class="material-icons title-sm" aria-hidden="true">keyboard_arrow_down</span>
          </label>
          <div class="accordion__content">
            <div class="formacoes">
              <div v-for="(form, formIdx) in education" :key="form.id" class="formacao">
                <div class="formacao-pdf">
                  <img
                    :src="form.image"
                    :alt="form.title"
                    width="100%"
                    loading="lazy"
                    @click="
                      useOptImage.openModal(
                        form.image,
                        form.title,
                        education.map((e) => ({ src: e.image, alt: `${e.title} — ${e.institution}` })),
                        formIdx
                      )
                    "
                  />
                  <button
                    type="button"
                    class="image-zoom-trigger"
                    :aria-label="`Ampliar diploma ${form.title}`"
                    title="Ampliar diploma"
                    @click="
                      useOptImage.openModal(
                        form.image,
                        form.title,
                        education.map((e) => ({ src: e.image, alt: `${e.title} — ${e.institution}` })),
                        formIdx
                      )
                    "
                  >
                    <span class="material-icons" aria-hidden="true">zoom_in</span>
                  </button>
                </div>
                <div class="formacao-info">
                  <span class="formacao-title">{{ form.title }}</span>
                  <span class="formacao-issuer">{{ form.institution }}</span>
                  <span class="formacao-duration">{{ form.duration }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section bg-solid-blue-1" v-intersect="{ class: 'fade-in-left', delay: 100 }">
      <div class="accordion">
        <div class="accordion__item">
          <input
            id="accordion-stack-current"
            type="checkbox"
            class="accordion__input"
            @change="trackAccordionToggle($event, 'stack_current')"
          />
          <label for="accordion-stack-current" class="accordion__label">
            <span class="title-sm">STACK ATUAL</span>
            <span class="material-icons title-sm" aria-hidden="true">keyboard_arrow_down</span>
          </label>
          <div class="accordion__content">
            <div class="hard-skills">
              <div v-for="(stack, stackKey) in currentStackByCategory" :key="`stack-${stackKey}`" class="stack-current">
                <span class="stack-title">{{ stack.title }}</span><br />
                <div class="list-hs">
                  <div v-for="(badge, badgeKey) in stack.badges" :key="`badge-${badgeKey}`" class="item-hs">
                    <img :src="badge.src" :alt="badge.title" loading="lazy" />
                    <div class="text-hs">
                      <span class="title-hs">{{ badge.title }}</span><br />
                      <span class="subtitle-hs">
                        <span v-for="star in 5" :key="`star-${star}`">
                          <span v-if="badge.proficiency_level && star <= badge.proficiency_level" class="material-icons">star</span>
                          <span v-else class="material-icons">star_outline</span>
                        </span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section" v-intersect="{ class: 'fade-in-left', delay: 150 }">
      <div class="accordion">
        <div class="accordion__item">
          <input
            id="accordion-soft-skills"
            type="checkbox"
            class="accordion__input"
            @change="trackAccordionToggle($event, 'soft_skills')"
          />
          <label for="accordion-soft-skills" class="accordion__label">
            <span class="title-sm">SOFT SKILLS</span>
            <span class="material-icons title-sm" aria-hidden="true">keyboard_arrow_down</span>
          </label>
          <div class="accordion__content">
            <Modal
              id="modal-soft-skill"
              :no-close-modal-click-backdrop="true"
              size="sm"
              :hidden-footer="true"
            >
              <template #header>
                <div class="d-flex d-flex--align-center d-flex--justify-start d-flex--gap-10px w-100">
                  <div class="material-icons text--size-30px">{{ selectedSoftSkill?.icon }}</div>
                  <div class="text--bolder text--size-16px overflow--hidden text--ellipsis text--nowrap">
                    {{ selectedSoftSkill?.label }}<br />
                    <div v-if="selectedSoftSkill" class="overflow--hidden text--ellipsis text--nowrap">
                      <span v-for="star in 5" :key="`star-${star}`" class="material-icons text--size-12px">
                        {{
                          star <= Math.floor(selectedSoftSkill.level)
                            ? 'star'
                            : star === Math.ceil(selectedSoftSkill.level) && selectedSoftSkill.level % 1 >= 0.5
                              ? 'star_half'
                              : 'star_outline'
                        }}
                      </span>
                    </div>
                  </div>
                </div>
              </template>
              <template #default>
                <div v-if="modalChoiceView === 'form_feedback'">
                  <form class="form-contact" @submit.prevent="sendFeedbackSoftSkill">
                    <div class="avaliar overflow--hidden text--nowrap text--ellipsis" @mouseleave="hoverRating = 0">
                      <span
                        v-for="star in 5"
                        :key="star"
                        class="material-icons"
                        @mousemove="handleMouseMove($event, star)"
                        @click="selectedRating = getStarValue($event, star)"
                      >
                        {{ getStarIcon(star) }}
                      </span>
                    </div>
                    <div class="inputs">
                      <label for="fb-name">
                        <span>NOME</span>
                        <input id="fb-name" v-model="formName" type="text" name="fb-name" required />
                      </label>
                      <label for="fb-cargo">
                        <span>CARGO (opcional)</span>
                        <input
                          id="fb-cargo"
                          v-model="formCargo"
                          type="text"
                          name="fb-cargo"
                          placeholder="Ex: Product Owner, Tech Lead, Dev..."
                        />
                      </label>
                      <label for="fb-contact">
                        <span>CONTATO (E-MAIL/TELEFONE/LINK)</span>
                        <input id="fb-contact" v-model="formContact" type="text" name="fb-contact" required />
                      </label>
                      <label for="fb-description">
                        <span>FEEDBACK (opcional)</span>
                        <textarea id="fb-description" v-model="formDescription" rows="2" name="fb-description" />
                      </label>
                    </div>
                    <div v-if="!hasFeedbackConsent" class="consent-warning-box" role="alert">
                      <div class="consent-warning-box__header">
                        <span class="material-icons" aria-hidden="true">cookie</span>
                        <strong>Consentimento de cookies necessário</strong>
                      </div>
                      <p>
                        Para enviar feedbacks, autorize os cookies de formulários e feedbacks nas
                        preferências de privacidade.
                      </p>
                      <div class="consent-warning-box__actions">
                        <button
                          type="button"
                          class="consent-warning-box__btn consent-warning-box__btn--primary"
                          @click="handleAuthorizeFormCookies"
                        >
                          Autorizar agora
                        </button>
                        <button
                          type="button"
                          class="consent-warning-box__btn"
                          @click="handleOpenPrivacyBanner"
                        >
                          Configurar privacidade
                        </button>
                      </div>
                    </div>
                    <div class="actions-form">
                      <button type="button" class="btn btn--sm w-100" :disabled="sendingFormSoftSkill" @click="viewDetails()">
                        VOLTAR
                      </button>
                      <button
                        type="submit"
                        class="btn btn--sm w-100"
                        :disabled="sendingFormSoftSkill || !hasFeedbackConsent"
                        :aria-disabled="sendingFormSoftSkill || !hasFeedbackConsent"
                        :title="!hasFeedbackConsent ? 'Autorize os cookies de formulário para habilitar o envio' : undefined"
                      >
                        {{ sendingFormSoftSkill ? 'ENVIANDO...' : 'ENVIAR' }}
                      </button>
                    </div>
                  </form>
                </div>
                <div v-else-if="modalChoiceView === 'view_feedbacks'">
                  <i class="text--bolder text--size-12px">"{{ selectedSoftSkill?.description }}"</i>
                  <div class="feedbacks">
                    <div v-for="(feed, feedIndex) in feedbacksBySoftSkill" :key="`feedback-${feedIndex}`" class="feedback">
                      <div class="header-feedback">
                        <span class="title-feedback">
                          {{ feed.name }}<br />
                          <i>{{ feed.cargo }}</i>
                        </span>
                        <div class="rating-feedback">
                          <span v-for="star in 5" :key="`star-${star}`" class="material-icons text--size-12px">
                            {{
                              star <= Math.floor(feed.levelSelected)
                                ? 'star'
                                : star === Math.ceil(feed.levelSelected) && feed.levelSelected % 1 >= 0.5
                                  ? 'star_half'
                                  : 'star_outline'
                            }}
                          </span>
                        </div>
                      </div>
                      <div class="description-feedback">"{{ feed.feedback }}"</div>
                    </div>
                  </div>
                  <button type="button" class="btn btn--sm w-100" @click="viewDetails()">VOLTAR</button>
                </div>
                <div v-else>
                  <i class="text--bolder text--size-12px">"{{ selectedSoftSkill?.description }}"</i>
                  <hr />
                  <div class="ptb-1">
                    Trabalha ou já trabalhou comigo? Se puder, deixe um feedback sobre esta soft skill.
                  </div>
                  <div class="d-flex d-flex--justify-between d-flex--align-center d-flex--gap-12px">
                    <button type="button" class="btn btn--sm w-100" @click="viewDetails('form_feedback')">
                      ENVIAR FEEDBACK
                    </button>
                    <button
                      v-if="feedbacksBySoftSkill.length > 0"
                      type="button"
                      class="btn btn--sm w-100"
                      @click="viewDetails('view_feedbacks')"
                    >
                      VER FEEDBACKS
                    </button>
                  </div>
                </div>
              </template>
            </Modal>

            <div v-if="loadingSoftSkills && softSkills.length === 0" class="d-flex w-100 d-flex--align-center d-flex--justify-center">
              <span>Carregando Soft Skills...</span>
            </div>
            <div v-else-if="softSkills.length > 0" class="soft-skills">
              <div
                v-for="soft in softSkills"
                :key="soft.id"
                class="soft-skill"
                tabindex="0"
                role="button"
                @click="openModalSoftSkillsAndFeedbacks(soft)"
                @keydown.enter="openModalSoftSkillsAndFeedbacks(soft)"
              >
                <div class="header-skill">
                  <span class="material-icons" aria-hidden="true">{{ soft.icon }}</span>
                  <span class="label-skill">{{ soft.label }}</span>
                </div>
                <span class="description-skill">{{ soft.description }}</span>
                <div class="level-skill">
                  <span v-for="star in 5" :key="`star-${star}`" class="material-icons" aria-hidden="true">
                    {{
                      star <= Math.floor(soft.level)
                        ? 'star'
                        : star === Math.ceil(soft.level) && soft.level % 1 >= 0.5
                          ? 'star_half'
                          : 'star_outline'
                    }}
                  </span>
                </div>
              </div>
            </div>
            <div v-else class="d-flex w-100 d-flex--align-center d-flex--justify-center">
              <span>Nenhuma Soft Skill encontrada.</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section bg-solid-blue-1" v-intersect="{ class: 'fade-in-left', delay: 200 }">
      <div class="accordion">
        <div class="accordion__item">
          <input
            id="accordion-techs"
            type="checkbox"
            class="accordion__input"
            @change="trackAccordionToggle($event, 'hard_skills')"
          />
          <label for="accordion-techs" class="accordion__label">
            <span class="title-sm">HARD SKILLS</span>
            <span class="material-icons title-sm" aria-hidden="true">keyboard_arrow_down</span>
          </label>
          <div class="accordion__content">
            <div class="hard-skills">
              <div v-for="(stack, stackKey) in technologies" :key="`all-stack-${stackKey}`" class="stack-current">
                <span class="stack-title">{{ stack.title }}</span><br />
                <div class="list-hs">
                  <div v-for="(badge, badgeKey) in stack.badges" :key="`all-badge-${badgeKey}`" class="item-hs">
                    <img :src="badge.src" :alt="badge.title" loading="lazy" />
                    <div class="text-hs">
                      <span class="title-hs">{{ badge.title }}</span><br />
                      <div class="subtitle-hs">
                        <span v-for="star in 5" :key="`star-${star}`">
                          <span v-if="badge.proficiency_level && star <= badge.proficiency_level" class="material-icons">star</span>
                          <span v-else class="material-icons">star_outline</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section" v-intersect="{ class: 'fade-in-left', delay: 250 }">
      <div class="accordion">
        <div class="accordion__item">
          <input
            id="accordion-trajectory"
            type="checkbox"
            class="accordion__input"
            @change="trackAccordionToggle($event, 'trajectory')"
          />
          <label for="accordion-trajectory" class="accordion__label">
            <span class="title-sm">TRAJETÓRIA</span>
            <span class="material-icons title-sm" aria-hidden="true">keyboard_arrow_down</span>
          </label>
          <div class="accordion__content">
            <div class="trajectory">
              <div v-for="(trajectory, tKey) in trajectories" :key="`trajectory-${tKey}`" class="item-trajectory">
                <div class="year-trajectory">{{ trajectory.year }}</div>
                <div class="text-trajectory">{{ trajectory.text }}</div>
                <div class="resume-trajectory">
                  <div v-for="(html, hKey) in trajectory.html" :key="`html-${hKey}`" class="resume-trajectory-item">
                    <div v-if="html.type === 'images'" class="resume-images">
                      <img
                        v-for="(image, iKey) in html.data"
                        :key="`image-${iKey}`"
                        class="resume-image"
                        :src="image.url"
                        :alt="image.text"
                        loading="lazy"
                      />
                    </div>
                    <div v-else-if="html.type === 'links'" class="resume-links">
                      <template v-for="(link, lKey) in html.data" :key="`link-${lKey}`">
                        <nuxt-link v-if="link.url.startsWith('/')" class="resume-link" :to="link.url">
                          {{ link.text }}
                        </nuxt-link>
                        <a
                          v-else
                          class="resume-link"
                          :href="link.url"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {{ link.text }}
                        </a>
                      </template>
                    </div>
                  </div>
                </div>
              </div>
              <div class="trail"></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section bg-solid-blue-1" v-intersect="{ class: 'fade-in-left', delay: 300 }">
      <Modal id="modal-contact-form" title="Entrar em contato" :hidden-footer="true">
        <form class="form-contact" @submit.prevent="sendMessage">
          <div class="inputs">
            <label for="contact-name">
              <span>NOME</span>
              <input id="contact-name" v-model="formName" type="text" name="contact-name" required />
            </label>
            <label for="contact-channel">
              <span>CONTATO (E-MAIL/TELEFONE/LINK)</span>
              <input id="contact-channel" v-model="formContact" type="text" name="contact-channel" required />
            </label>
            <label for="contact-description">
              <span>MOTIVO DO CONTATO</span>
              <textarea id="contact-description" v-model="formDescription" rows="5" name="contact-description" required />
            </label>
          </div>
          <div v-if="!hasFeedbackConsent" class="consent-warning-box" role="alert">
            <div class="consent-warning-box__header">
              <span class="material-icons" aria-hidden="true">cookie</span>
              <strong>Consentimento de cookies necessário</strong>
            </div>
            <p>
              Para enviar mensagens pelo formulário de contato, autorize os cookies de formulários
              nas preferências de privacidade.
            </p>
            <div class="consent-warning-box__actions">
              <button
                type="button"
                class="consent-warning-box__btn consent-warning-box__btn--primary"
                @click="handleAuthorizeFormCookies"
              >
                Autorizar agora
              </button>
              <button
                type="button"
                class="consent-warning-box__btn"
                @click="handleOpenPrivacyBanner"
              >
                Configurar privacidade
              </button>
            </div>
          </div>
          <div class="actions-form">
            <button type="button" class="btn btn--sm w-100" :disabled="sendingForm" @click="closeModalContact">
              CANCELAR
            </button>
            <button
              type="submit"
              class="btn btn--sm w-100"
              :disabled="sendingForm || !hasFeedbackConsent"
              :aria-disabled="sendingForm || !hasFeedbackConsent"
              :title="!hasFeedbackConsent ? 'Autorize os cookies de formulário para habilitar o envio' : undefined"
            >
              {{ sendingForm ? 'ENVIANDO...' : 'ENVIAR' }}
            </button>
          </div>
        </form>
      </Modal>

      <div class="accordion">
        <div class="accordion__item">
          <input
            id="accordion-send-message"
            type="checkbox"
            class="accordion__input"
            @change="trackAccordionToggle($event, 'contact_me')"
          />
          <label for="accordion-send-message" class="accordion__label">
            <span class="title-sm">ENTRAR EM CONTATO / FREELANCER</span>
            <span class="material-icons title-sm" aria-hidden="true">keyboard_arrow_down</span>
          </label>
          <div class="accordion__content">
            <div class="contact-freelancer">
              <img src="/gifs/glootie.gif" alt="Iniciar contato para projetos" loading="lazy" @click="openModalContact" />
              <div class="text-contact">
                <p>
                  Tem uma proposta de projeto, trabalho freelancer ou deseja iniciar uma colaboração?
                  Fico à disposição para conversar!
                </p>
                <button type="button" class="btn btn--lg w-100" @click="openModalContact">
                  Entrar em contato
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
@use "assets/style/about" as *;

.experiences-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.experience-card {
  padding: 18px 20px;
  border-radius: 10px;
  background-color: var(--surface-card);
  border: 1px solid var(--surface-card-border);
  border-left: 3px solid var(--br-solid-brown);
  display: flex;
  flex-direction: column;
  gap: 10px;

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 8px;
  }

  &__role {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
  }

  &__company {
    font-size: 13px;
    color: var(--color-solid-brown-4);
    font-weight: 600;
  }

  &__period {
    font-size: 12px;
    font-weight: 600;
    padding: 4px 10px;
    border-radius: 999px;
    background-color: var(--bg-opacity-1);
    color: var(--color-solid-brown-4);
  }

  &__summary {
    margin: 0;
    font-size: 14px;
    line-height: 1.6;
  }

  &__highlights {
    margin: 0;
    padding-left: 18px;
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 13px;
    line-height: 1.5;
    color: var(--text-muted);
  }

  &__tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;

    span {
      font-size: 11px;
      font-weight: 600;
      padding: 3px 8px;
      border-radius: 999px;
      border: 1px solid var(--surface-card-border);
      background-color: var(--bg-opacity-1);
    }
  }
}

.consent-warning-box {
  width: 100%;
  padding: 12px 14px;
  border-radius: 8px;
  border: 1px solid rgba(200, 173, 140, 0.55);
  border-left: 4px solid #c8ad8c;
  background-color: var(--bg-opacity-1);
  display: flex;
  flex-direction: column;
  gap: 8px;
  text-align: left;

  &__header {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: var(--color-solid-brown-4);

    .material-icons {
      font-size: 18px;
    }
  }

  p {
    margin: 0;
    font-size: 12px;
    line-height: 1.5;
    color: var(--color-solid-blue-1);
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  &__btn {
    padding: 6px 12px;
    border-radius: 6px;
    border: 1px solid var(--surface-card-border);
    background-color: var(--surface-card-strong);
    color: var(--color-solid-blue-1);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: border-color 180ms ease, background-color 180ms ease, transform 180ms ease;

    &:hover {
      border-color: var(--br-solid-brown);
      transform: translateY(-1px);
    }

    &--primary {
      background-color: #1b2932;
      border-color: #c8ad8c;
      color: #eee6db;

      &:hover {
        background-color: #131d24;
        color: #ffffff;
      }
    }
  }
}

.actions-form .btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  transform: none;
}
</style>
