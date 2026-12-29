import type { LoadingStage } from '~/types/portfolio'
import { useI18n } from '~/composables/useI18n'

const createInitialStages = (t: (key: string) => string): LoadingStage[] => [
  { id: 'init', label: t('loading.stageInit'), weight: 15, completed: false },
  { id: 'data', label: t('loading.stageData'), weight: 45, completed: false },
  { id: 'assets', label: t('loading.stageAssets'), weight: 28, completed: false },
  { id: 'ready', label: t('loading.stageReady'), weight: 12, completed: false },
]

// Estado inicial único e consistente (SSR === Client):
// Nasce `true` em todo carregamento completo da página (F5 / acesso direto)
// e muda para `false` uma única vez após concluir o carregamento inicial.
export const useLoading = () => useState<boolean>('app-splash-visible', () => true)

export const useLoadingController = () => {
  const { t } = useI18n()
  const isLoading = useLoading()
  const hasCompletedInitialLoad = useState<boolean>('app-splash-completed', () => false)
  const isRunningInitialLoad = useState<boolean>('app-splash-running', () => false)
  const stages = useState<LoadingStage[]>('loading-stages', () => createInitialStages(t))
  const progress = useState<number>('loading-progress', () => 0)
  const stageLabel = useState<string>('loading-stage-label', () => t('loading.stageInit'))
  const canContinue = useState<boolean>('loading-can-continue', () => false)
  const dismissedByUser = useState<boolean>('loading-dismissed-by-user', () => false)

  /**
   * Inicia o ciclo da splash uma única vez por execução da SPA.
   * Retorna `false` se já tiver sido concluída ou já estiver em andamento.
   */
  const beginInitialLoad = (): boolean => {
    if (hasCompletedInitialLoad.value || isRunningInitialLoad.value) {
      return false
    }
    isRunningInitialLoad.value = true
    isLoading.value = true
    stages.value = createInitialStages(t)
    progress.value = 0
    stageLabel.value = stages.value[0].label
    canContinue.value = false
    dismissedByUser.value = false
    return true
  }

  const startStage = (stageId: LoadingStage['id'], customLabel?: string) => {
    if (hasCompletedInitialLoad.value) return
    const stage = stages.value.find((item) => item.id === stageId)
    if (stage) {
      stageLabel.value = customLabel || stage.label
    }
  }

  const updateStageProgress = (stageId: LoadingStage['id'], ratio: number, customLabel?: string) => {
    if (hasCompletedInitialLoad.value) return
    const clampedRatio = Math.max(0, Math.min(1, ratio))
    let total = 0

    for (const stage of stages.value) {
      if (stage.completed) {
        total += stage.weight
      } else if (stage.id === stageId) {
        total += stage.weight * clampedRatio
        if (customLabel) {
          stageLabel.value = customLabel
        }
      }
    }

    progress.value = Math.max(progress.value, Math.min(100, Math.round(total)))
  }

  const completeStage = (stageId: LoadingStage['id']) => {
    if (hasCompletedInitialLoad.value) return
    const stage = stages.value.find((item) => item.id === stageId)
    if (stage) {
      stage.completed = true
    }

    const total = stages.value.reduce((acc, item) => acc + (item.completed ? item.weight : 0), 0)
    progress.value = Math.max(progress.value, Math.min(100, Math.round(total)))
  }

  const allowManualContinue = () => {
    if (hasCompletedInitialLoad.value) return
    canContinue.value = true
  }

  const finish = () => {
    if (hasCompletedInitialLoad.value) return
    stages.value.forEach((stage) => {
      stage.completed = true
    })
    progress.value = 100
    canContinue.value = true
    stageLabel.value = t('loading.allReady')
  }

  const dismiss = (manual = false) => {
    if (hasCompletedInitialLoad.value) {
      isLoading.value = false
      return
    }
    if (manual) {
      dismissedByUser.value = true
    }
    hasCompletedInitialLoad.value = true
    isRunningInitialLoad.value = false
    isLoading.value = false
  }

  return {
    isLoading,
    showSplash: isLoading,
    hasCompletedInitialLoad,
    isRunningInitialLoad,
    stages,
    progress,
    stageLabel,
    canContinue,
    dismissedByUser,
    beginInitialLoad,
    startStage,
    updateStageProgress,
    completeStage,
    allowManualContinue,
    finish,
    dismiss,
  }
}
