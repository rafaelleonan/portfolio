export const useModal = () => {
  const activeModalId = useState<string | null>('active-modal-id', () => null)

  const openModal = (id: string) => {
    activeModalId.value = id
    if (import.meta.client) {
      document.body.classList.add('modal-open')
    }
  }

  const closeModal = () => {
    activeModalId.value = null
    if (import.meta.client) {
      document.body.classList.remove('modal-open')
    }
  }

  return { activeModalId, openModal, closeModal }
}
