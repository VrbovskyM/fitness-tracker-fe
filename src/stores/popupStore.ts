import { defineStore } from 'pinia'
import { reactive } from 'vue'

export const usePopupStore = defineStore('popup', () => {
  // state
  const popups = reactive<Record<string, boolean>>({})

  // actions
  const open = (id: string) => {
    closeAll()
    popups[id] = true
  }

  const close = (id: string) => {
    popups[id] = false
  }

  const closeAll = () => {
    Object.keys(popups).forEach((id) => (popups[id] = false))
  }

  const isOpen = (id: string): boolean => {
    return !!popups[id]
  }

  const toggle = (id: string) => {
    if (isOpen(id)) {
      close(id)
    } else {
      open(id)
    }
  }

  return {
    // state
    popups,
    // actions
    open,
    close,
    closeAll,
    isOpen,
    toggle,
  }
})
