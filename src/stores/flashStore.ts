import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface FlashMessage {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title?: string
  message: string
  duration?: number
}

export const useFlashStore = defineStore('flash', () => {
  const messages = ref<FlashMessage[]>([])

  const addMessage = (message: Omit<FlashMessage, 'id'>) => {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9)
    const flashMessage: FlashMessage = {
      id,
      duration: 5000,
      ...message
    }
    
    messages.value.push(flashMessage)
    
    // Auto remove after duration
    if (flashMessage.duration && flashMessage.duration > 0) {
      setTimeout(() => {
        removeMessage(id)
      }, flashMessage.duration)
    }
  }

  const removeMessage = (id: string) => {
    const index = messages.value.findIndex(msg => msg.id === id)
    if (index > -1) {
      messages.value.splice(index, 1)
    }
  }

  const clearAll = () => {
    messages.value = []
  }

  // Convenience methods
  const success = (message: string, title?: string) => {
    addMessage({ type: 'success', message, title })
  }

  const error = (message: string, title?: string) => {
    addMessage({ type: 'error', message, title })
  }

  const warning = (message: string, title?: string) => {
    addMessage({ type: 'warning', message, title })
  }

  const info = (message: string, title?: string) => {
    addMessage({ type: 'info', message, title })
  }

  return {
    messages,
    addMessage,
    removeMessage,
    clearAll,
    success,
    error,
    warning,
    info
  }
})