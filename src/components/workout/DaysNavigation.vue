<template>
    <div class="bg-gray-900 border-b border-gray-700 shadow-sm sticky top-18 z-40">
        <div class="px-5 py-5">
            <!-- Horizontal scrollable days -->
            <div class="flex gap-3 overflow-x-auto scrollbar-hide pb-1">
                <DayPill v-for="day in days" :key="day.id" :day="day" :is-active="day.id === activeDayId"
                    @select="$emit('select-day', day.id)" />

                <!-- Add Day Button - Different design -->
                <button @click="$emit('add-day')" :class="[
                    'flex-shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap flex items-center gap-2',
                    getSecondaryButtonColors('green')
                ]">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Add Day
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import DayPill from './DayPill.vue'
import { useTheme } from '@/composables/useTheme'

const { getSecondaryButtonColors } = useTheme()

defineProps({
    days: {
        type: Array,
        default: () => []
    },
    activeDayId: {
        type: Number,
        default: null
    }
})

defineEmits(['select-day', 'add-day'])
</script>

<style scoped>
.scrollbar-hide {
    /* Hide scrollbar for IE, Edge and Firefox */
    -ms-overflow-style: none;
    /* IE and Edge */
    scrollbar-width: none;
    /* Firefox */
}

/* Hide scrollbar for Chrome, Safari and Opera */
.scrollbar-hide::-webkit-scrollbar {
    display: none;
}
</style>