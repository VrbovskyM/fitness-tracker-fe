<template>
  <Teleport to="body">
    <Transition :name="fullscreen ? 'modal-slide' : 'modal-fade'">
      <!-- Modal Background -->
      <div
        v-if="isOpen"
        class="fixed inset-0 z-40"
        :class="fullscreen ? 'bg-main' : 'modal-backdrop backdrop-blur-sm'"
        @click="close"
        data-modal-backdrop
      >
        <div
          class="absolute inset-x-0 top-0 h-full flex items-center justify-center"
          :style="viewportStyle"
        >
          <div
            ref="content"
            class="relative z-50 text-primary box-border"
            :class="[
              fullscreen ? 'h-full w-full bg-main' : 'max-h-[90%] rounded-lg shadow-lg bg-surface',
              fullscreen || $slots.footer ? 'flex flex-col overflow-hidden' : 'overflow-auto',
              modalClass,
            ]"
            :role="fullscreen ? 'dialog' : undefined"
            :aria-modal="fullscreen || undefined"
            :aria-label="fullscreen ? title : undefined"
            @click.stop
            data-modal-content
          >
            <header v-if="fullscreen" class="shrink-0 gradient-surface-br border-b border-subtle">
              <div class="max-w-md mx-auto flex items-center gap-3 px-4 py-3">
                <button
                  type="button"
                  autofocus
                  class="size-9 flex items-center justify-center rounded-md border border-subtle text-muted hover:text-primary hover:bg-hover cursor-pointer"
                  :aria-label="closeButtonAriaLabel ?? 'Back'"
                  @click="close"
                >
                  <BackIcon />
                </button>
                <h2 class="text-lg font-semibold tracking-tight">{{ title }}</h2>
              </div>
            </header>
            <div v-else class="flex shrink-0 p-2 justify-end">
              <button
                @click="close"
                class="text-muted hover:text-primary transition-colors rounded-lg p-1 hover:bg-hover"
                :aria-label="closeButtonAriaLabel ?? 'Close modal'"
              >
                <CloseIcon class-name="w-6 h-6" />
              </button>
            </div>
            <slot name="header" />

            <!-- Regular Content -->
            <div :class="fullscreen || $slots.footer ? 'min-h-0 overflow-y-auto' : 'pb-5 px-5'">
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
import { BackIcon, CloseIcon } from '@/components/icons'
import { useModalStore } from '@/stores/modalStore'

// ======================
// TYPES & INTERFACES
// ======================
interface IProps {
  modalId: string
  modalClass?: string
  fullscreen?: boolean
  closeButtonAriaLabel?: string
  title?: string
  subtitle?: string
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<IProps>(), { fullscreen: false })

// ======================
// EMITS
// ======================
const emit = defineEmits<{ dismiss: [] }>()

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

// ======================
// METHODS
// ======================
function close(): void {
  modalStore.close(props.modalId)
  emit('dismiss')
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
.modal-backdrop {
  background: rgba(0, 0, 0, 0.5);
}

@media (prefers-reduced-motion: no-preference) {
  .modal-slide-enter-active,
  .modal-slide-leave-active {
    transition:
      transform 0.2s ease,
      opacity 0.2s ease;
  }

  .modal-slide-enter-from,
  .modal-slide-leave-to {
    transform: translateX(1.5rem);
    opacity: 0;
  }
}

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
