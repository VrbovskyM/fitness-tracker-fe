<template>
    <div>
        <!-- Loading Skeletons -->
        <div v-if="loading">
            <div v-for="i in 3" :key="i" class="bg-gray-800 rounded-2xl h-36 animate-pulse mb-6" />
        </div>

        <!-- Reorder Mode Header -->
        <div v-if="isReorderMode && !loading" class="mb-4 p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg">
            <div class="flex items-center justify-between">
                <div>
                    <h3 class="text-blue-300 font-medium">Reorder Mode</h3>
                    <p class="text-blue-300/70 text-sm">Drag and drop training plans to reorder them</p>
                </div>
                <button @click="$emit('exit-reorder-mode')"
                    class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
                    Done
                </button>
            </div>
        </div>

        <!-- Workout Cards -->
        <div v-if="!loading">
            <TrainingPlanCard v-for="(workout, index) in workouts" :key="workout.id" :training-plan="workout"
                :is-reorder-mode="isReorderMode"
                @click="!isReorderMode && $emit('open-workout', workout.id)"
                @edit="!isReorderMode && $emit('edit-workout', workout)"
                @delete="!isReorderMode && $emit('delete-workout', workout.id)" @save="$emit('save-workout', $event)"
                @reorder-mode="$emit('reorder-mode', $event)" @edit-days="$emit('edit-days', $event)"
                />
        </div>
    </div>
</template>

<script setup lang="ts">
import TrainingPlanCard from './TrainingPlanCard.vue'
import type { TrainingPlan } from '@/models/TrainingPlanModel';

interface Props {
    workouts: TrainingPlan[]
    loading?: boolean
    isReorderMode?: boolean
}

const props = withDefaults(defineProps<Props>(), {
    loading: false,
    isReorderMode: false
})

const emit = defineEmits([
    'open-workout',
    'edit-workout',
    'delete-workout',
    'save-workout',
    'reorder-mode',
    'edit-days',
    'exit-reorder-mode',
    'reorder-workouts'
])


</script>