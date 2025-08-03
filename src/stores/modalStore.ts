import { defineStore } from 'pinia'

export const useModalStore = defineStore('modal', {
  state: () => ({
    modals: {} as Record<string, boolean>,
  }),
  actions: {
    open(id: string) {
      this.modals[id] = true
    },
    close(id: string) {
      this.modals[id] = false
    },
    closeAll() {
      Object.keys(this.modals).forEach((id) => (this.modals[id] = false))
    },
    isOpen(id: string): boolean {
      return !!this.modals[id]
    },
  },
})
