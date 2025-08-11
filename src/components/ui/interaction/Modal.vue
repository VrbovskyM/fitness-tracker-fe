<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <!-- Modal Background -->
      <div
        v-if="isOpen"
        class="fixed inset-0 flex items-center justify-center z-40 w-full h-full overflow-hidden backdrop-blur-sm"
        style="background: rgba(0, 0, 0, 0.5)"
        @click.self="close"
      >
        <!-- Inner Modal -->
        <div
          class="relative z-50 text-white max-h-[90%] overflow-auto rounded-lg shadow-lg box-border"
          :class="[modalClass, fullScreen ? 'bg-gray-900' : 'bg-gray-800']"
          @click.stop
        >
          <!-- Header with close button -->
          <div
            class="flex"
            :class="
              fullScreen
                ? 'px-5 py-4 border-b border-gray-700/50 items-center gap-4'
                : 'p-2 justify-end'
            "
          >
            <button
              @click="close"
              class="text-gray-400 hover:text-white transition-colors rounded-lg flex-shrink-0"
              :class="fullScreen ? 'p-2 hover:bg-gray-800/60' : 'p-1 hover:bg-gray-700/50'"
              :aria-label="closeButtonAriaLabel"
            >
              <BackIcon v-if="fullScreen" class-name="w-5 h-5"></BackIcon>
              <CloseIcon v-else class-name="w-6 h-6"></CloseIcon>
            </button>

            <!-- Title section for fullscreen -->
            <div v-if="fullScreen && (props.title || props.subtitle)" class="flex-1 min-w-0">
              <h2 v-if="props.title" class="text-lg font-semibold text-white truncate">
                {{ props.title }}
              </h2>
              <p v-if="props.subtitle" class="text-sm text-gray-400 truncate">
                {{ props.subtitle }}
              </p>
            </div>
          </div>

          <!-- Modal Content -->
          <div class="pb-5" :class="fullScreen ? '' : 'px-5'">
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
