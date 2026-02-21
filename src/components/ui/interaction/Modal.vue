<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <!-- Modal Background -->
      <div
        v-if="isOpen"
        class="fixed inset-0 flex items-center justify-center z-40 backdrop-blur-sm"
        style="background: rgba(0, 0, 0, 0.5)"
        @click.self="close"
        data-modal-backdrop
      >
        <!-- Inner Modal - Regular -->
        <div
          :class="[
            'relative z-50 text-white max-h-[90%] overflow-auto rounded-lg shadow-lg box-border',
            props.isView ? 'bg-gray-900' : 'bg-gray-800',
            modalClass,
          ]"
          @click.stop
          data-modal-content
        >
          <!-- Regular Header -->
          <div class="flex p-2 justify-end">
            <button
              @click="close"
              class="text-gray-400 hover:text-white transition-colors rounded-lg p-1 hover:bg-gray-700/50"
              :aria-label="closeButtonAriaLabel"
            >
              <CloseIcon class="w-6 h-6" />
            </button>
          </div>

          <!-- Regular Content -->
          <div :class="isView ? '' : 'pb-5 px-5'">
            <slot />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { onMounted, onUnmounted, computed, watch } from 'vue'
import { useModalStore } from '@/stores/modalStore.ts'
import { CloseIcon } from '@/components/icons'

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  modalId: string
  modalClass?: string
  isView?: boolean
  closeButtonAriaLabel?: string
  title?: string
  subtitle?: string
}

// ======================
// PROPS
// ======================
const props = defineProps<Props>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const modalStore = useModalStore()

// ======================
// REACTIVE STATE
// ======================
let previousBodyOverflow: string | null = null
let previousBodyPaddingRight: string | null = null

// ======================
// COMPUTED
// ======================
const isOpen = computed(() => modalStore.isOpen(props.modalId))
const closeButtonAriaLabel = computed(() => props.closeButtonAriaLabel || 'Close modal')

// ======================
// METHODS
// ======================
function close() {
  modalStore.close(props.modalId)
}

function handleEscape(event: KeyboardEvent) {
  if (event.key === 'Escape' && isOpen.value) {
    close()
  }
}

// ======================
// LIFECYCLE HOOKS
// ======================
onMounted(() => {
  document.addEventListener('keydown', handleEscape)
  watch(
    isOpen,
    (open) => {
      if (open) {
        previousBodyOverflow = document.body.style.overflow
        previousBodyPaddingRight = document.body.style.paddingRight
        document.body.style.overflow = 'hidden'
        document.body.style.paddingRight = '0px'
      } else {
        if (previousBodyOverflow !== null) document.body.style.overflow = previousBodyOverflow
        if (previousBodyPaddingRight !== null)
          document.body.style.paddingRight = previousBodyPaddingRight
      }
    },
    { immediate: true },
  )
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleEscape)
  if (previousBodyOverflow !== null) document.body.style.overflow = previousBodyOverflow
  if (previousBodyPaddingRight !== null) document.body.style.paddingRight = previousBodyPaddingRight
})
</script>

<style scoped>
/* Modal fade transition */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.2s ease;
}

.modal-fade-enter-active .relative {
  transition: all 0.2s ease;
}

.modal-fade-leave-active .relative {
  transition: all 0.2s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-from .relative {
  opacity: 0;
  transform: scale(0.9);
}

.modal-fade-leave-to .relative {
  opacity: 0;
  transform: scale(0.9);
}
</style>
