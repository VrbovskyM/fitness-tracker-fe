<template>
    <div class="space-y-3">
        <div v-for="(exercise, index) in exercises" :key="exercise.id" class="relative">
            <ExerciseCard :exercise="exercise" @edit="$emit('edit-exercise', exercise)"
                @delete="$emit('delete-exercise', exercise.id)"
                @add-progress="$emit('add-progress', exercise.id, $event)"
                @show-graph="$emit('show-graph', exercise)" />

            <!-- Modern divider between exercises -->
            <div v-if="index < exercises.length - 1" class="flex items-center justify-center my-6">
                <div class="flex-1 h-px bg-gradient-to-r from-transparent via-gray-700/50 to-transparent"></div>
                <div class="mx-4 w-2 h-2 rounded-full bg-gray-700/60"></div>
                <div class="flex-1 h-px bg-gradient-to-r from-transparent via-gray-700/50 to-transparent"></div>
            </div>
        </div>
    </div>
</template>

<script setup>
import ExerciseCard from './ExerciseCard.vue'

defineProps({
    exercises: {
        type: Array,
        default: () => []
    },
    dayId: {
        type: Number,
        required: true
    }
})

defineEmits(['edit-exercise', 'delete-exercise', 'add-progress', 'show-graph'])
</script>