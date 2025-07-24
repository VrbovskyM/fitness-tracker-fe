<template>
    <div class="border-l-8 rounded-2xl bg-gray-900/30 p-4" :class="exerciseColorBorder">
        <!-- Exercise Header -->
        <div class="flex gap-4 mb-2">
            <!-- Exercise Image -->
            <div class="w-16 h-16 bg-gray-700 rounded-xl flex items-center justify-center flex-shrink-0">
                <img v-if="exercise.imageUrl" :src="exercise.imageUrl" :alt="exercise.name"
                    class="w-full h-full object-cover rounded-xl">
                <span v-else class="text-gray-500 text-xs">IMG</span>
            </div>

            <!-- Exercise Info -->
            <div class="flex-1">
                <h3 class="text-lg font-semibold text-white mb-1">{{ exercise.name }}</h3>
                <p class="text-gray-400 text-sm leading-relaxed">{{ exercise.note }}</p>
            </div>

            <!-- Menu Button -->
            <button @click="showMenu = !showMenu"
                class="text-gray-400 hover:text-gray-300 p-1 rounded-lg hover:bg-gray-700 transition-colors h-8">
                ⋯
            </button>
        </div>

        <!-- Progress Tracks -->
        <div v-if="exercise.progressTracks && exercise.progressTracks.length > 0" class="bg-gray-900/50 rounded-xl">
            <div class="space-y-2">
                <ProgressTrack v-for="track in exercise.progressTracks" :key="track.id" :track="track"
                    @edit="handleEditTrack" />
            </div>
        </div>

        <!-- Dropdown Menu -->
        <div v-if="showMenu"
            class="absolute right-5 mt-2 bg-gray-700 rounded-lg shadow-lg border border-gray-600 py-1 z-10 min-w-32">
            <button @click="$emit('edit'); showMenu = false"
                class="block w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-600">
                Edit Exercise
            </button>
            <button @click="$emit('delete'); showMenu = false"
                class="block w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-gray-600">
                Delete
            </button>
        </div>
    </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import ProgressTrack from '@/components/exercise/ProgressTrack.vue'

const props = defineProps({
    exercise: {
        type: Object,
        required: true
    }
})

defineEmits(['edit', 'delete', 'add-progress', 'show-graph'])

const showMenu = ref(false)
const showAddProgress = ref(false)

// Thick border colors for exercise identification
const exerciseBorderColors = [
    'border-l-blue-500',
    'border-l-emerald-500',
    'border-l-amber-500',
    'border-l-purple-500',
    'border-l-pink-500',
    'border-l-cyan-500',
    'border-l-orange-500',
    'border-l-indigo-500',
    'border-l-red-500',
    'border-l-teal-500'
]

// Generate consistent color based on exercise ID or name
const getExerciseColorIndex = () => {
    if (props.exercise.id) {
        return props.exercise.id % exerciseBorderColors.length
    }
    // Fallback to name-based hash if no ID
    const hash = props.exercise.name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
    return hash % exerciseBorderColors.length
}

const exerciseColorBorder = computed(() => {
    return exerciseBorderColors[getExerciseColorIndex()]
})

const handleEditTrack = (track) => {
    console.log('Edit track:', track)
    // TODO: Show edit track form
}
</script>