<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div
        v-if="isOpen"
        class="fixed inset-0 flex items-center justify-center z-50 w-full h-full overflow-hidden backdrop-blur-sm"
        style="background: rgba(0,0,0,0.5);"
        @click.self="close"
      >
        <div
          class="relative z-50 text-white bg-gray-800 max-h-[90%] overflow-auto rounded-lg shadow-lg p-2 sm:p-5 pt-10 box-border"
          :class="modalClass"
          @click.stop
        >
          <button
            @click="close"
            class="absolute top-2 right-2 text-gray-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-gray-700/50"
            :aria-label="closeButtonAriaLabel"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <div class="mt-2">
            <slot />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, computed } from 'vue'
import { useModalStore } from '@/stores/modalStore'

const props = defineProps<{ modalId: string, modalClass?: string, closeButtonAriaLabel?: string }>()
const modalStore = useModalStore()

const isOpen = computed(() => modalStore.modals[props.modalId])
const closeButtonAriaLabel = computed(() => props.closeButtonAriaLabel || 'Close modal')

function close() {
  modalStore.close(props.modalId)
}

function handleEscape(event: KeyboardEvent) {
  if (event.key === 'Escape' && isOpen.value) {
    close()
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleEscape)
})
onUnmounted(() => {
  document.removeEventListener('keydown', handleEscape)
})
</script>

<style scoped>
/* Ensure smooth transitions */
.transition-opacity {
    transition-property: opacity;
}

.transition {
    transition-property: all;
}
</style>
