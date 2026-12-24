import type { LoadingStage } from '~/types/portfolio'

const createInitialStages = (): LoadingStage[] => [
  { id: 'init', label: 'Inicializando aplicação e tema...', weight: 15, completed: false },
  { id: 'data', label: 'Carregando dados do portfólio...', weight: 45, completed: false },
  { id: 'assets', label: 'Preparando assets críticos...', weight: 28, completed: false },
  { id: 'ready', label: 'Finalizando interface...', weight: 12, completed: false },
]

export const useLoading = () => useState<boolean>('loading', () => false)

export const useLoadingController = () => {
  const isLoading = useLoading()
  const stages = useState<LoadingStage[]>('loading-stages', createInitialStages)
  const progress = useState<number>('loading-progress', () => 0)
  const stageLabel = useState<string>('loading-stage-label', () => 'Inicializando aplicação...')
  const canContinue = useState<boolean>('loading-can-continue', () => false)
  const dismissedByUser = useState<boolean>('loading-dismissed-by-user', () => false)

  const reset = () => {
    stages.value = createInitialStages()
    progress.value = 0
    stageLabel.value = stages.value[0].label
    canContinue.value = false
    dismissedByUser.value = false
    isLoading.value = true
  }

  const startStage = (stageId: LoadingStage['id'], customLabel?: string) => {
    const stage = stages.value.find((item) => item.id === stageId)
    if (stage) {
      stageLabel.value = customLabel || stage.label
    }
  }

  const updateStageProgress = (stageId: LoadingStage['id'], ratio: number, customLabel?: string) => {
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
    const stage = stages.value.find((item) => item.id === stageId)
    if (stage) {
      stage.completed = true
    }

    const total = stages.value.reduce((acc, item) => acc + (item.completed ? item.weight : 0), 0)
    progress.value = Math.max(progress.value, Math.min(100, Math.round(total)))
  }

  const allowManualContinue = () => {
    canContinue.value = true
  }

  const finish = () => {
    stages.value.forEach((stage) => {
      stage.completed = true
    })
    progress.value = 100
    canContinue.value = true
    stageLabel.value = 'Tudo pronto!'
  }

  const dismiss = (manual = false) => {
    if (manual) {
      dismissedByUser.value = true
    }
    isLoading.value = false
  }

  return {
    isLoading,
    stages,
    progress,
    stageLabel,
    canContinue,
    dismissedByUser,
    reset,
    startStage,
    updateStageProgress,
    completeStage,
    allowManualContinue,
    finish,
    dismiss,
  }
}
