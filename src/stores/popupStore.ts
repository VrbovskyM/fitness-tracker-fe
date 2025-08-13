import { defineStore } from 'pinia'

export const usePopupStore = defineStore('popup', {
  state: () => ({
    popups: {} as Record<string, boolean>,
  }),
  actions: {
    open(id: string) {
      // Close all other popups when opening a new one (only one popup should be open at a time)
      this.closeAll()
      this.popups[id] = true
    },
    close(id: string) {
      this.popups[id] = false
    },
    closeAll() {
      Object.keys(this.popups).forEach((id) => (this.popups[id] = false))
    },
    isOpen(id: string): boolean {
      return !!this.popups[id]
    },
    toggle(id: string) {
      if (this.isOpen(id)) {
        this.close(id)
      } else {
        this.open(id)
      }
    },
  },
})
