<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <!-- Modal Background -->
      <div
        v-if="isOpen"
        class="fixed inset-0 z-40 backdrop-blur-sm"
        style="background: rgba(0, 0, 0, 0.5)"
        @click="close"
        data-modal-backdrop
      >
        <div
          class="absolute inset-x-0 top-0 h-full flex items-center justify-center"
          :style="viewportStyle"
        >
          <!-- Inner Modal - Regular -->
          <div
            ref="content"
            :class="[
              'relative z-50 text-primary max-h-[90%] rounded-lg shadow-lg box-border',
              $slots.footer ? 'flex flex-col overflow-hidden' : 'overflow-auto',
              props.isView ? 'bg-main' : 'bg-surface',
              modalClass,
            ]"
            @click.stop
            data-modal-content
          >
            <!-- Regular Header -->
            <div class="flex shrink-0 p-2 justify-end">
              <button
                @click="close"
                class="text-muted hover:text-primary transition-colors rounded-lg p-1 hover:bg-hover"
                :aria-label="closeButtonAriaLabel"
              >
                <CloseIcon class-name="w-6 h-6" />
              </button>
            </div>
            <slot name="header" />

            <!-- Regular Content -->
            <div :class="$slots.footer ? 'min-h-0 overflow-y-auto' : isView ? '' : 'pb-5 px-5'">
              <slot />
            </div>
            <div v-if="$slots.footer" class="shrink-0">
              <slot name="footer" />
            </div>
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
import { CloseIcon } from '@/components/icons'
import { useModalStore } from '@/stores/modalStore'

// ======================
// TYPES & INTERFACES
// ======================
interface IProps {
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
const props = defineProps<IProps>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const modalStore = useModalStore()

// ======================
// REACTIVE STATE
// ======================
const viewportStyle = ref<{ top: string; height: string }>()
const content = ref<HTMLElement>()

// ======================
// COMPUTED
// ======================
const isOpen = computed(() => modalStore.isOpen(props.modalId))
const closeButtonAriaLabel = computed(() => props.closeButtonAriaLabel || 'Close modal')

// ======================
// METHODS
// ======================
function close(): void {
  modalStore.close(props.modalId)
}

function handleEscape(event: KeyboardEvent): void {
  if (event.key === 'Escape' && isOpen.value) {
    close()
  }
}

// ======================
// WATCHERS
// ======================
watch(content, (element) => {
  element?.querySelector<HTMLElement>('[autofocus]')?.focus({ preventScroll: true })
})

watch(
  isOpen,
  (open, _, onCleanup) => {
    if (!open) return

    const body = document.body.style
    const { overflow, paddingRight } = body
    body.overflow = 'hidden'
    body.paddingRight = '0px'
    document.addEventListener('keydown', handleEscape)

    const viewport = window.visualViewport
    function measure(): void {
      viewportStyle.value = viewport
        ? { top: `${viewport.offsetTop}px`, height: `${viewport.height}px` }
        : undefined
    }

    measure()
    viewport?.addEventListener('resize', measure)
    viewport?.addEventListener('scroll', measure)

    onCleanup(() => {
      viewport?.removeEventListener('resize', measure)
      viewport?.removeEventListener('scroll', measure)
      document.removeEventListener('keydown', handleEscape)
      body.overflow = overflow
      body.paddingRight = paddingRight
    })
  },
  { immediate: true },
)
</script>

<style scoped>
/* Modal fade transition */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.2s ease;
}

.modal-fade-enter-active .relative {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.modal-fade-leave-active .relative {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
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
