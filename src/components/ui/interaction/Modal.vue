<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <!-- Modal Background -->
      <div
        v-if="isOpen"
        class="fixed inset-0 flex items-center justify-center z-40 backdrop-blur-sm"
        style="background: rgba(0, 0, 0, 0.5)"
        @click.self="close"
      >
        <!-- Inner Modal - Fullscreen -->
        <div
          v-if="fullScreen"
          class="relative z-50 text-white bg-gray-900 w-full h-full flex flex-col"
          :class="modalClass"
          @click.stop
        >
          <!-- Fullscreen Header -->
          <div
            class="bg-gradient-to-br from-gray-800/60 to-gray-800/30 backdrop-blur-md border-b border-gray-700/30 flex-shrink-0"
          >
            <div class="px-4 py-3">
              <div class="flex items-center gap-3">
                <!-- Back button -->
                <button
                  @click="close"
                  class="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-700/50 rounded-lg transition-all duration-200 flex-shrink-0 border border-gray-600/30 hover:border-gray-500/50"
                  :aria-label="closeButtonAriaLabel"
                >
                  <BackIcon class="w-4 h-4" />
                </button>

                <!-- Title section -->
                <div class="min-w-0 flex-1">
                  <!-- Title -->
                  <div v-if="props.title" class="flex items-center gap-2">
                    <h2 class="font-semibold text-white ml-3.5 text-lg truncate">
                      {{ props.title }}
                    </h2>
                  </div>

                  <!-- Subtitle -->
                  <p v-if="props.subtitle" class="text-gray-400 text-sm mt-0.5 ml-3.5 truncate">
                    {{ props.subtitle }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Progress bar accent -->
            <div class="h-0.5 bg-gray-700 overflow-hidden">
              <div class="h-full bg-gradient-to-r from-blue-400 to-blue-500 w-full"></div>
            </div>
          </div>

          <!-- Fullscreen Content -->
          <div class="flex-1 min-h-0 overflow-auto pb-5">
            <slot />
          </div>
        </div>

        <!-- Inner Modal - Regular -->
        <div
          v-else
          class="relative z-50 text-white bg-gray-800 max-h-[90%] overflow-auto rounded-lg shadow-lg box-border"
          :class="modalClass"
          @click.stop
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
          <div class="pb-5 px-5">
            <slot />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, computed } from 'vue'
import { useModalStore } from '@/stores/modalStore.ts'
import { BackIcon, CloseIcon } from '@/components/icons'

const props = defineProps<{
  modalId: string
  modalClass?: string
  fullScreen?: boolean
  closeButtonAriaLabel?: string
  title?: string
  subtitle?: string
}>()

const modalStore = useModalStore()

const isOpen = computed(() => modalStore.isOpen(props.modalId))
const closeButtonAriaLabel = computed(() => props.closeButtonAriaLabel || 'Close modal')

function close() {
  modalStore.close(props.modalId)
}

function handleEscape(event: KeyboardEvent) {
  if (event.key === 'Escape' && isOpen.value) {
    close()
  }
}

import { watch } from 'vue'

let previousBodyOverflow: string | null = null
let previousBodyPaddingRight: string | null = null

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
  // Restore body scroll when modal is destroyed
  if (previousBodyOverflow !== null) document.body.style.overflow = previousBodyOverflow
  if (previousBodyPaddingRight !== null) document.body.style.paddingRight = previousBodyPaddingRight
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
