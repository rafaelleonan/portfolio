export interface AppNotification {
  id: number
  message: string
  type: 'success' | 'error' | 'info' | 'warning'
  duration: number
}

const activeTimers = new Map<number, ReturnType<typeof setTimeout>>()

export function useNotifications() {
  const notifications = useState<AppNotification[]>('app-notifications', () => [])
  const counter = useState<number>('app-notifications-counter', () => 0)

  function removeNotification(id: number) {
    const timer = activeTimers.get(id)
    if (timer) {
      clearTimeout(timer)
      activeTimers.delete(id)
    }
    notifications.value = notifications.value.filter((n) => n.id !== id)
  }

  function addNotification(
    message: string,
    type: AppNotification['type'] = 'info',
    duration = 3500
  ) {
    const id = ++counter.value
    notifications.value = [...notifications.value, { id, message, type, duration }]

    if (import.meta.client) {
      const timer = setTimeout(() => {
        removeNotification(id)
      }, duration)
      activeTimers.set(id, timer)
    }
  }

  return {
    notifications,
    addNotification,
    removeNotification,
  }
}
