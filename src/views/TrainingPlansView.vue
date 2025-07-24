<template>
    <!-- Main Content -->
    <div class="px-5 py-6 pb-24">

        <!-- Workout Grid -->
        <TrainingPlanGrid :workouts="workouts" :loading="isLoading" @open-workout="handleOpenTrainingPlan"
            @edit-workout="handleEditTrainingPlan" @delete-workout="handleDeleteTrainingPlan" />

        <!-- Empty State -->
        <div v-if="!isLoading && workouts.length === 0" class="text-center py-16">
            <div class="text-6xl mb-4 opacity-50">💪</div>
            <h3 class="text-lg font-semibold text-gray-400 mb-2">No workouts yet</h3>
            <p class="text-gray-500 text-sm">Create your first workout to get started</p>
        </div>
    </div>

    <!-- Floating Action Button -->
    <button @click="showCreateForm = true"
        class="fixed bottom-20 right-5 w-14 h-14 bg-blue-500 hover:bg-blue-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center text-2xl font-light z-10">
        +
    </button>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import TrainingPlanGrid from '@/components/trainingPlan/TrainingPlanGrid.vue'
import AppButton from '@/components/ui/AppButton.vue'

interface Workout {
    id: number
    name: string
    note: string
    daysCount: number
    exercisesCount: number
}

const router = useRouter()

// State
const workouts = ref<Workout[]>([
    {
        id: 1,
        name: 'Full Body',
        note: 'Focus on compound movements and progressive overload',
        daysCount: 3,
        exercisesCount: 12
    },
    {
        id: 2,
        name: 'Upper/Lower',
        note: 'Squats, deadlifts, and accessory work',
        daysCount: 2,
        exercisesCount: 8
    },
    {
        id: 3,
        name: 'PPL',
        note: 'Perfect for beginners and busy schedules',
        daysCount: 3,
        exercisesCount: 15
    },
    {
        id: 3,
        name: 'PPL',
        note: 'Perfect for beginners and busy schedules',
        daysCount: 3,
        exercisesCount: 15
    },
    {
        id: 3,
        name: 'PPL',
        note: 'Perfect for beginners and busy schedules',
        daysCount: 3,
        exercisesCount: 15
    },
    {
        id: 3,
        name: 'PPL',
        note: 'Perfect for beginners and busy schedules',
        daysCount: 3,
        exercisesCount: 15
    }
])

const isLoading = ref<boolean>(false)
const showCreateForm = ref<boolean>(false)

// Methods
const handleOpenTrainingPlan = (trainingPlanId: number) => {
    router.push(`/training-plan/${trainingPlanId}`)
}

const handleEditTrainingPlan = (trainingPlan: Workout) => {
    console.log('Edit training plan:', trainingPlan)
    // Open edit form
}

const handleDeleteTrainingPlan = (trainingPlanId: number) => {
    console.log('Delete training plan:', trainingPlanId)
    // Show confirmation dialog
}

// Load workouts on mount
onMounted(() => {
    // fetchWorkouts()
})
</script>