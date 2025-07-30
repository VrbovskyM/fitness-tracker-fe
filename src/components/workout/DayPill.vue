<template>
    <button @click="$emit('select', day.id)" :class="[
        'flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap',
        isActive
            ? getSecondaryButtonColors('purple')
            : getSecondaryButtonColors('gray')
    ]">
        {{ day.name }}
        <span v-if="day.exercises && day.exercises.length > 0" :class="[
            'ml-2 px-1.5 py-0.5 rounded-full text-xs',
            isActive ? 'bg-purple-400/30 text-purple-200' : 'bg-gray-400/30 text-gray-300'
        ]">
            {{ day.exercises.length }}
        </span>
    </button>
</template>

<script setup lang="ts">
import { useTheme } from '@/composables/useTheme'

const { getPrimaryButtonColors, getSecondaryButtonColors } = useTheme()
defineProps({
    day: {
        type: Object,
        required: true
    },
    isActive: {
        type: Boolean,
        default: false
    }
})

defineEmits(['select'])
</script>