<template>
    <Teleport to="body">
        <Transition enter-active-class="transition-opacity ease-out duration-300" enter-from-class="opacity-0"
            enter-to-class="opacity-100" leave-active-class="transition-opacity ease-in duration-200"
            leave-from-class="opacity-100" leave-to-class="opacity-0">
            <div v-if="isOpen" class="fixed inset-0 flex items-center justify-center z-50 w-full h-full overflow-hidden"
                style="background-color: rgba(0, 0, 0, 0.5); backdrop-filter: blur(4px);" @click="handleBackdropClick">
                <Transition enter-active-class="transition ease-out duration-300 transform"
                    enter-from-class="scale-50 opacity-0" enter-to-class="scale-100 opacity-100"
                    leave-active-class="transition ease-in duration-200 transform"
                    leave-from-class="scale-100 opacity-100" leave-to-class="scale-50 opacity-0">
                    <div v-if="isOpen"
                        class="relative z-50 text-white bg-gray-800  max-h-[90%] overflow-auto rounded-lg shadow-lg p-2 sm:p-5 pt-10 box-border"
                        :class="modalClass" @click.stop>
                        <!-- Close button -->
                        <div class="flex justify-end">
                            <button @click="close"
                                class="absolute top-2 right-2 text-gray-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-gray-700/50"
                                :aria-label="closeButtonAriaLabel">
                                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                        d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <!-- Modal content -->
                        <div class="mt-2">
                            <slot />
                        </div>
                    </div>
                </Transition>
            </div>
        </Transition>
    </Teleport>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'

interface Props {
    isOpen: boolean
    closeOnBackdrop?: boolean
    modalClass?: string
    closeButtonAriaLabel?: string
}

interface Emits {
    (e: 'close'): void
    (e: 'update:isOpen', value: boolean): void
}

const props = withDefaults(defineProps<Props>(), {
    closeOnBackdrop: true,
    modalClass: '',
    closeButtonAriaLabel: 'Close modal'
})

const emit = defineEmits<Emits>()

const close = () => {
    emit('close')
    emit('update:isOpen', false)
}

const handleBackdropClick = () => {
    if (props.closeOnBackdrop) {
        close()
    }
}

// Handle escape key
const handleEscape = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && props.isOpen) {
        close()
    }
}

// Add/remove escape key listener when modal opens/closes
watch(() => props.isOpen, (isOpen) => {
    if (isOpen) {
        document.addEventListener('keydown', handleEscape)
        // Prevent body scroll when modal is open
        document.body.style.overflow = 'hidden'
    } else {
        document.removeEventListener('keydown', handleEscape)
        // Restore body scroll when modal is closed
        document.body.style.overflow = ''
    }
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
