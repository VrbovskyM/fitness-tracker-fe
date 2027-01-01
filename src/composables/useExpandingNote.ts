import type { Ref } from 'vue'

export function useExpandingNote(): {
  noteHeight: Ref<string | undefined>
  resizeNote: (event: Event) => void
} {
  const noteHeight = ref<string>()

  function resizeNote(event: Event): void {
    const field = event.target as HTMLTextAreaElement
    const borders = field.offsetHeight - field.clientHeight
    field.style.height = '0px'
    noteHeight.value = `${field.scrollHeight + borders}px`
    field.style.height = ''
  }

  return { noteHeight, resizeNote }
}
