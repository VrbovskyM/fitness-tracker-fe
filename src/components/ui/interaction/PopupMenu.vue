<template>
    <Teleport to="body">
        <div v-if="show" class="fixed inset-0 z-50" @click="$emit('close')">
            <div class="absolute bg-gray-800 border border-gray-700 rounded-lg shadow-xl py-1 min-w-48"
                :style="menuPosition" @click.stop>
                <slot />
            </div>
        </div>
    </Teleport>
</template>

<script setup lang="ts">
import { computed, ref, watch, nextTick } from 'vue'

type Position = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'

interface Props {
    show: boolean
    triggerElement?: Element | null
    position?: Position
    offset?: { x: number, y: number }
}

const props = withDefaults(defineProps<Props>(), {
    show: false,
    triggerElement: null,
    position: 'bottom-right',
    offset: () => ({ x: 0, y: 4 })
})

const emit = defineEmits<{
    close: []
}>()

const menuPosition = computed(() => {
    if (!props.triggerElement) {
        // Fallback to center if no trigger element
        return {
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)'
        }
    }

    const rect = props.triggerElement.getBoundingClientRect()
    const menuWidth = 192 // min-w-48 = 192px
    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight

    let top, left, transform = 'none'

    switch (props.position) {
        case 'bottom-right':
            // Position below button, right-aligned
            top = rect.bottom + props.offset.y
            left = rect.right - menuWidth + props.offset.x
            // Check if menu would go off-screen to the left
            if (left < 0) {
                left = rect.left + props.offset.x
            }
            break
        case 'bottom-left':
            // Position below button, left-aligned
            top = rect.bottom + props.offset.y
            left = rect.left + props.offset.x
            // Check if menu would go off-screen to the right
            if (left + menuWidth > viewportWidth) {
                left = rect.right - menuWidth + props.offset.x
            }
            break
        case 'top-right':
            // Position above button, right-aligned
            top = rect.top - props.offset.y
            left = rect.right - menuWidth + props.offset.x
            transform = 'translateY(-100%)'
            if (left < 0) {
                left = rect.left + props.offset.x
            }
            break
        case 'top-left':
            // Position above button, left-aligned
            top = rect.top - props.offset.y
            left = rect.left + props.offset.x
            transform = 'translateY(-100%)'
            if (left + menuWidth > viewportWidth) {
                left = rect.right - menuWidth + props.offset.x
            }
            break
        default:
            // Default to bottom-right
            top = rect.bottom + props.offset.y
            left = rect.right - menuWidth + props.offset.x
            if (left < 0) {
                left = rect.left + props.offset.x
            }
    }

    // Ensure menu doesn't go below viewport
    if (top + 200 > viewportHeight) { // approximate menu height
        top = rect.top - props.offset.y
        transform = 'translateY(-100%)'
    }

    // Ensure menu doesn't go above viewport
    if (top < 0) {
        top = rect.bottom + props.offset.y
        transform = 'none'
    }

    return {
        top: `${top}px`,
        left: `${left}px`,
        transform
    }
})
</script>
