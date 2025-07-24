<template>
    <div class="">
        <!-- Exercise Header -->
        <div class="flex gap-4 mb-2">
            <!-- Exercise Image -->
            <div class="w-16 h-16 bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0">
                <img v-if="exercise.imageUrl" :src="exercise.imageUrl" :alt="exercise.name"
                    class="w-full h-full object-cover rounded-lg">
                <span v-else class="text-gray-500 text-xs">IMG</span>
            </div>

            <!-- Exercise Info -->
            <div class="flex-1 relative">
                <!-- Gradient background that fades to transparent -->
                <div class="absolute inset-0 rounded-lg" :class="exerciseGradientBg"></div>

                <div class="relative px-3 py-2">
                    <h3 class="text-lg font-semibold text-white mb-1">{{ exercise.name }}</h3>
                    <p class="text-gray-400 text-sm leading-relaxed">{{ exercise.note }}</p>
                </div>
            </div>

            <!-- Menu Button -->
            <button @click="showMenu = !showMenu"
                class="text-gray-400 hover:text-gray-300 p-1 rounded-lg hover:bg-gray-700 transition-colors h-8">
                ⋯
            </button>
        </div>

        <!-- Progress Tracks -->
        <div v-if="exercise.progressTracks && exercise.progressTracks.length > 0" class="bg-gray-900/50 rounded-lg">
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

// Gradient colors that seamlessly blend into background
const exerciseGradients = [
    'bg-gradient-to-r from-blue-600/45 via-blue-500/25 to-transparent',
    'bg-gradient-to-r from-emerald-600/45 via-emerald-500/25 to-transparent',
    'bg-gradient-to-r from-amber-600/45 via-amber-500/25 to-transparent',
    'bg-gradient-to-r from-purple-600/45 via-purple-500/25 to-transparent',
    'bg-gradient-to-r from-pink-600/45 via-pink-500/25 to-transparent',
    'bg-gradient-to-r from-cyan-600/45 via-cyan-500/25 to-transparent',
    'bg-gradient-to-r from-orange-600/45 via-orange-500/25 to-transparent',
    'bg-gradient-to-r from-indigo-600/45 via-indigo-500/25 to-transparent',
    'bg-gradient-to-r from-red-600/45 via-red-500/25 to-transparent',
    'bg-gradient-to-r from-teal-600/45 via-teal-500/25 to-transparent'
]

// Generate consistent color based on exercise ID or name
const getExerciseColorIndex = () => {
    if (props.exercise.id) {
        return props.exercise.id % exerciseGradients.length
    }
    // Fallback to name-based hash if no ID
    const hash = props.exercise.name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
    return hash % exerciseGradients.length
}

const exerciseGradientBg = computed(() => {
    return exerciseGradients[getExerciseColorIndex()]
})

const handleEditTrack = (track) => {
    console.log('Edit track:', track)
    // TODO: Show edit track form
}
</script>
