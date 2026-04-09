import { defineStore } from 'pinia'
import { ref } from 'vue'

export const usePageHeaderStore = defineStore('pageHeader', () => {
  const title = ref<string | null>(null)
  const subtitle = ref<string | null>(null)

  const set = (newTitle: string | null, newSubtitle?: string | null) => {
    title.value = newTitle ?? null
    subtitle.value = newSubtitle ?? null
  }

  const clear = () => {
    title.value = null
    subtitle.value = null
  }

  return { title, subtitle, set, clear }
})
