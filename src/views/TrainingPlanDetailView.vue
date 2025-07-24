<template>
    <div class="h-full flex flex-col">
        <!-- Days Navigation (Horizontal) - Fixed -->
        <DaysNavigation :days="workout.exerciseDays" :active-day-id="activeDayId" @select-day="handleDaySelect"
            @add-day="handleAddDay" />

        <!-- Selected Day Content - Scrollable -->
        <div class="px-5 py-6 overflow-y-auto flex-1">

            <!-- Exercises List -->
            <ExerciseList v-if="activeDay" :exercises="activeDay.exercises" :day-id="activeDayId"
                @edit-exercise="handleEditExercise" @delete-exercise="handleDeleteExercise"
                @add-progress="handleAddProgress" @show-graph="handleShowGraph" />

            <!-- Add Exercise Button - After exercises -->
            <div v-if="activeDay" class="mt-6">
                <button @click="showAddExercise = true" :class="[
                    'w-full px-4 py-3 rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2',
                    getSecondaryButtonColors('purple')
                ]">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Add Exercise
                </button>
            </div>

            <!-- Empty State - No Exercises -->
            <div v-if="activeDay && (!activeDay.exercises || activeDay.exercises.length === 0)"
                class="text-center py-16">
                <div class="text-6xl mb-4 opacity-50">💪</div>
                <h3 class="text-lg font-semibold text-gray-400 mb-2">No exercises yet</h3>
                <p class="text-gray-500 text-sm">Add your first exercise to get started</p>
            </div>
        </div>
    </div>
</template>
<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import DaysNavigation from '@/components/workout/DaysNavigation.vue'
import ExerciseList from '@/components/workout/ExerciseList.vue'
import { useTheme } from '@/composables/useTheme'

const route = useRoute()
const { getSecondaryButtonColors } = useTheme()

// Props from router
const workoutId = route.params.id

// State
const activeDayId = ref(null)
const showAddExercise = ref(false)

// Mock workout data (replace with API call later)
const workout = ref({
    id: 1,
    name: 'Upper Body Power',
    note: 'Focus on compound movements and progressive overload',
    exerciseDays: [
        {
            id: 1,
            name: 'Push Day',
            exercises: [
                {
                    id: 1,
                    name: 'Bench Press',
                    note: 'Focus on form, control the weight',
                    imageUrl: null,
                    progressTracks: [
                        { id: 1, name: 'Working Set', weight: 185, reps: 5, note: 'RPE 8' },
                        { id: 2, name: 'Backoff Set', weight: 155, reps: 8, note: 'Focus on form' }
                    ]
                },
                {
                    id: 1,
                    name: 'Bench Press',
                    note: 'Focus on form, control the weight',
                    imageUrl: null,
                    progressTracks: [
                        { id: 1, name: 'Working Set', weight: 185, reps: 5, note: 'RPE 8' },
                        { id: 2, name: 'Backoff Set', weight: 155, reps: 8, note: 'Focus on form' }
                    ]
                },
                {
                    id: 1,
                    name: 'Bench Press',
                    note: 'Focus on form, control the weight',
                    imageUrl: null,
                    progressTracks: [
                        { id: 1, name: 'Working Set', weight: 185, reps: 5, note: 'RPE 8' },
                        { id: 2, name: 'Backoff Set', weight: 155, reps: 8, note: 'Focus on form' }
                    ]
                },
                {
                    id: 1,
                    name: 'Bench Press',
                    note: 'Focus on form, control the weight',
                    imageUrl: null,
                    progressTracks: [
                        { id: 1, name: 'Working Set', weight: 185, reps: 5, note: 'RPE 8' },
                        { id: 2, name: 'Backoff Set', weight: 155, reps: 8, note: 'Focus on form' }
                    ]
                },
                {
                    id: 1,
                    name: 'Bench Press',
                    note: 'Focus on form, control the weight',
                    imageUrl: null,
                    progressTracks: [
                        { id: 1, name: 'Working Set', weight: 185, reps: 5, note: 'RPE 8' },
                        { id: 2, name: 'Backoff Set', weight: 155, reps: 8, note: 'Focus on form' }
                    ]
                },
                {
                    id: 1,
                    name: 'Bench Press',
                    note: 'Focus on form, control the weight',
                    imageUrl: null,
                    progressTracks: [
                        { id: 1, name: 'Working Set', weight: 185, reps: 5, note: 'RPE 8' },
                        { id: 2, name: 'Backoff Set', weight: 155, reps: 8, note: 'Focus on form' }
                    ]
                },

                {
                    id: 2,
                    name: 'Overhead Press',
                    note: 'Keep core tight, drive through heels',
                    imageUrl: null,
                    progressTracks: [
                        { id: 3, name: 'Working Set', weight: 135, reps: 5, note: 'Good depth' }
                    ]
                }
            ]
        },
        {
            id: 2,
            name: 'Pull Day',
            exercises: [
                {
                    id: 3,
                    name: 'Deadlift',
                    note: 'Keep back straight, drive through heels',
                    imageUrl: null,
                    progressTracks: [
                        { id: 4, name: 'Working Set', weight: 225, reps: 5, note: 'Perfect form' },
                        { id: 5, name: 'Backoff Set', weight: 185, reps: 8, note: 'Speed work' }
                    ]
                },
                {
                    id: 4,
                    name: 'Pull-ups',
                    note: 'Full range of motion',
                    imageUrl: null,
                    progressTracks: [
                        { id: 6, name: 'Bodyweight', weight: 0, reps: 12, note: 'Clean reps' }
                    ]
                }
            ]
        },
        {
            id: 3,
            name: 'Legs',
            exercises: [
                {
                    id: 5,
                    name: 'Squat',
                    note: 'Go below parallel',
                    imageUrl: null,
                    progressTracks: [
                        { id: 7, name: 'Working Set', weight: 205, reps: 5, note: 'Good depth' }
                    ]
                }
            ]
        },
        {
            id: 4,
            name: 'Cardio',
            exercises: []
        }
    ]
})

// Computed
const activeDay = computed(() => {
    if (!activeDayId.value) return null
    return workout.value.exerciseDays.find(day => day.id === activeDayId.value)
})

// Methods
const handleDaySelect = (dayId) => {
    activeDayId.value = dayId
}

const handleAddDay = () => {
    console.log('Add new day')
    // TODO: Show add day form
}

const handleEditExercise = (exercise) => {
    console.log('Edit exercise:', exercise)
    // TODO: Show edit exercise form
}

const handleDeleteExercise = (exerciseId) => {
    console.log('Delete exercise:', exerciseId)
    // TODO: Show confirmation dialog
}

const handleAddProgress = (exerciseId, progressData) => {
    console.log('Add progress:', exerciseId, progressData)
    // TODO: Add progress track
}

const handleShowGraph = (exercise) => {
    console.log('Show graph for:', exercise)
    // TODO: Show progress graph modal
}

// Initialize with first day selected
onMounted(() => {
    if (workout.value.exerciseDays.length > 0) {
        activeDayId.value = workout.value.exerciseDays[0].id
    }
})
</script>