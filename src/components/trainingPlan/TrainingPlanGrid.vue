<template>
    <div>
        <!-- Loading Skeletons -->
        <div v-if="loading">
            <div v-for="i in 3" :key="i" class="bg-gray-800 rounded-2xl h-36 animate-pulse mb-6" />
        </div>

        <!-- Workout Cards -->
        <div v-else>
            <TrainingPlanCard v-for="workout in workouts" :key="workout.id" :workout="workout"
                @click="$emit('open-workout', workout.id)" @edit="$emit('edit-workout', workout)"
                @delete="$emit('delete-workout', workout.id)" />
        </div>
    </div>
</template>

<script setup>
import TrainingPlanCard from './TrainingPlanCard.vue'

defineProps({
    workouts: {
        type: Array,
        default: () => []
    },
    loading: {
        type: Boolean,
        default: false
    }
})

defineEmits(['open-workout', 'edit-workout', 'delete-workout'])
</script>