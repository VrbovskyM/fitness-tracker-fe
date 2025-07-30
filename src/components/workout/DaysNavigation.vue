<template>
    <div class="bg-gray-900 border-b border-gray-700 shadow-sm ">
        <div class="px-5 py-5">
            <!-- Horizontal scrollable days -->
            <div class="flex gap-3 overflow-x-auto scrollbar-hide pb-1">
                <DayPill v-for="day in days" :key="day.id" :day="day" :is-active="day.id === activeDayId"
                    @select="handleDaySelect(day)" />

                <!-- Add Day Button - Different design -->
                <button @click="showAddDayModal = true" :class="[
                    'flex-shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap flex items-center gap-2',
                    getSecondaryButtonColors('green')
                ]">
                    <PlusIcon class-name="w-4 h-4" />
                    Add Day
                </button>
            </div>
        </div>

        <CreateDayForm :show="showAddDayModal" @close="showAddDayModal = false" @submit="handleAddDay" />
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import DayPill from './DayPill.vue'
import CreateDayForm from '@/components/forms/CreateDayForm.vue'
import { PlusIcon } from '@/components/icons'
import { useTheme } from '@/composables/useTheme'
import type { ExerciseDay } from '@/models/ExerciseDayModel';

const { getSecondaryButtonColors } = useTheme()

// Modal state
const showAddDayModal = ref(false)

const props = defineProps<{
    days: ExerciseDay[]
    activeDayId: number | null
}>()

const emit = defineEmits<{
    'select-day': [dayId: number]
    'add-day': [name: string]
}>()

// Handle day selection with null check
const handleDaySelect = (day: ExerciseDay) => {
    if (day.id !== undefined) {
        emit('select-day', day.id)
    }
}

// Handle adding a new day
const handleAddDay = (day: ExerciseDay) => {

    props.days.push(day)
}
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