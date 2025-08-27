import { defineStore } from 'pinia'
import { reactive } from 'vue'

export const useModalStore = defineStore('modal', () => {
  // state
  const modals = reactive<Record<string, boolean>>({})

  // actions
  const open = (id: string) => {
    modals[id] = true
  }

  const close = (id: string) => {
    modals[id] = false
  }

  const closeAll = () => {
    Object.keys(modals).forEach((id) => {
      modals[id] = false
    })
  }

  const isOpen = (id: string): boolean => {
    return !!modals[id]
  }

  return {
    // state
    modals,
    // actions
    open,
    close,
    closeAll,
    isOpen,
  }
})
