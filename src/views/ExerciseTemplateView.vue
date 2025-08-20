<template>
  <div class="bg-gray-900 text-white min-h-screen">
    <!-- Header -->
    <header class="bg-gray-800/60 border-b border-gray-700/30 p-4">
      <div class="flex items-center gap-3">
        <button @click="$router.back()" class="p-2 hover:bg-gray-700/50 rounded-lg">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
          </svg>
        </button>
        <h1 class="text-lg font-medium text-white">{{ exercise.name }}</h1>
      </div>
    </header>

    <div class="p-4 space-y-4">
      <!-- Exercise Image & Basic Info -->
      <div class="bg-gradient-to-br from-gray-800/60 to-gray-800/30 rounded-lg p-4 border border-gray-700/30">
        <div class="flex gap-4">
          <div class="w-24 h-24 bg-gray-800/50 rounded-lg overflow-hidden border border-gray-600/30 flex-shrink-0">
            <img 
              v-if="exercise.imageUrl" 
              :src="exercise.imageUrl" 
              :alt="exercise.name"
              class="w-full h-full object-cover"
            />
            <div v-else class="w-full h-full flex items-center justify-center">
              <svg class="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
              </svg>
            </div>
          </div>
          
          <div class="flex-1">
            <h2 class="text-xl font-bold text-white mb-2">{{ exercise.name }}</h2>
            <p class="text-gray-300 text-sm mb-3">{{ exercise.description || 'No description available.' }}</p>
            
            <!-- Muscle Groups -->
            <div v-if="exercise.muscleGroups?.length" class="flex flex-wrap gap-2">
              <span 
                v-for="muscle in exercise.muscleGroups" 
                :key="muscle.id"
                class="px-2 py-1 bg-blue-600/20 text-blue-300 text-xs rounded border border-blue-500/30"
              >
                {{ muscle.name }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Instructions -->
      <div class="bg-gradient-to-br from-gray-800/60 to-gray-800/30 rounded-lg p-4 border border-gray-700/30">
        <h3 class="text-lg font-medium text-white mb-3">How to perform</h3>
        <div class="space-y-3">
          <div v-for="(step, index) in instructions" :key="index" class="flex gap-3">
            <div class="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
              {{ index + 1 }}
            </div>
            <p class="text-gray-300 text-sm">{{ step }}</p>
          </div>
        </div>
      </div>

      <!-- Tips -->
      <div class="bg-gradient-to-br from-gray-800/60 to-gray-800/30 rounded-lg p-4 border border-gray-700/30">
        <h3 class="text-lg font-medium text-white mb-3">Tips</h3>
        <ul class="space-y-2">
          <li v-for="tip in tips" :key="tip" class="flex gap-2 items-start">
            <div class="w-1.5 h-1.5 bg-green-400 rounded-full mt-2 flex-shrink-0"></div>
            <p class="text-gray-300 text-sm">{{ tip }}</p>
          </li>
        </ul>
      </div>

      <!-- Add to Workout Button -->
      <button 
        @click="addToWorkout"
        class="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-3 rounded-lg font-medium transition-all"
      >
        Add to Workout
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface MuscleGroup {
  id: number
  name: string
}
const exercise = ref<ExerciseTemplate>({
  id: 1,
  userId: 1,
  imageUrl: 'https://example.com/exercise.jpg',
  name: 'Bench Press',
  description: 'A compound exercise that targets the chest, shoulders, and triceps.',
  muscleGroups: [{ id: 1, name: 'Chest' }, { id: 2, name: 'Shoulders' }, { id: 3, name: 'Triceps' }],
  isCustom: false
})
interface ExerciseTemplate {
  id: number
  userId?: number
  imageUrl?: string
  name: string
  description?: string
  muscleGroups?: MuscleGroup[]
  isCustom: boolean
}


// Sample data
const instructions = ref([
  "Set up the equipment and position yourself correctly",
  "Begin the movement with proper form and control",
  "Complete the full range of motion",
  "Return to starting position slowly"
])

const tips = ref([
  "Start with lighter weight to learn proper form",
  "Focus on controlled movements, not speed",
  "Keep your core engaged throughout the exercise",
  "Breathe properly during the movement"
])

const addToWorkout = () => {
  console.log('Adding exercise to workout:', props.exercise.name)
}
</script>