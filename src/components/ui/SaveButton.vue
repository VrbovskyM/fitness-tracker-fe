<template>
    <button @click="handleClick" :disabled="isLoading" :class="[
        'text-white rounded flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 disabled:transform-none',
        sizeClasses,
        isLoading ? 'disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed' : colorClasses
    ]">
        <!-- Loading spinner -->
        <svg v-if="isLoading" class="animate-spin" :class="iconSize" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor"
                d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
            </path>
        </svg>

        <!-- Success checkmark -->
        <svg v-else-if="justSaved" :class="[iconSize, 'text-green-400']" fill="none" stroke="currentColor"
            viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
        </svg>

        <!-- Default icon or checkmark -->
        <svg v-else :class="iconSize" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
        </svg>
    </button>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

interface Props {
    size?: 'small' | 'medium' | 'large'
    variant?: 'primary' | 'secondary' | 'success' | 'danger'
    onSave: () => Promise<boolean> | boolean
}

const props = withDefaults(defineProps<Props>(), {
    size: 'small',
    variant: 'primary'
})

const isLoading = ref(false)
const justSaved = ref(false)

const sizeClasses = computed(() => {
    switch (props.size) {
        case 'small': return 'w-10 h-6'
        case 'medium': return 'w-12 h-8 px-3'
        case 'large': return 'w-16 h-10 px-4'
        default: return 'w-10 h-6'
    }
})

const iconSize = computed(() => {
    switch (props.size) {
        case 'small': return 'w-3 h-3'
        case 'medium': return 'w-4 h-4'
        case 'large': return 'w-5 h-5'
        default: return 'w-3 h-3'
    }
})

const colorClasses = computed(() => {
    switch (props.variant) {
        case 'primary': return 'bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700'
        case 'secondary': return 'bg-gradient-to-br from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700'
        case 'success': return 'bg-gradient-to-br from-green-500 to-green-600 hover:from-green-600 hover:to-green-700'
        case 'danger': return 'bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700'
        default: return 'bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700'
    }
})

const handleClick = async () => {
    if (isLoading.value) return

    isLoading.value = true
    justSaved.value = false

    try {
        const result = await props.onSave()

        if (result) {
            // Show success state
            justSaved.value = true
            setTimeout(() => {
                justSaved.value = false
            }, 2000)
        }
    } catch (error) {
        console.error('Save failed:', error)
    } finally {
        isLoading.value = false
    }
}
</script>
