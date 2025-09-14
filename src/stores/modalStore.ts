import { defineStore } from 'pinia'
import { reactive } from 'vue'

export const useModalStore = defineStore(
  'modal',
  () => {
    // state
    const modals = reactive<Record<string, boolean>>({})

    // actions
    const open = (id: string) => {
      modals[id] = true
    }

    const close = (id: string) => {
      modals[id] = false
    }

    const toggle = (id: string) => {
      if(!modals[id]) {
        open(id)
      } else {
        modals[id] = !modals[id]
      }
    }

    const closeAll = () => {
      Object.keys(modals).forEach((id) => {
        modals[id] = false
      })
    }

    const isOpen = (id: string): boolean => {
      return !!modals[id]
    }

    const hasOpenModals = (): boolean => {
      return Object.values(modals).some(isOpen => isOpen)
    }

    return {
      // state
      modals,
      // actions
      open,
      close,
      toggle,
      closeAll,
      isOpen,
      hasOpenModals,
    }
  },
  {
    persist: {
      key: 'modal-store',
      storage: localStorage,
    },
  },
)
