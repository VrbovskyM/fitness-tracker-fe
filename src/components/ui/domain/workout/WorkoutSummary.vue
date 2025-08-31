<template>
  <div :class="containerClasses">
    <!-- Header -->
    <div class="flex justify-between items-center mb-6">
      <div>
        <h2 class="text-xl font-bold text-white">{{ title || 'Workout Summary' }}</h2>
        <p v-if="date" class="text-gray-400 text-sm">{{ formatDate(date) }}</p>
      </div>

      <div v-if="duration" class="text-right">
        <div class="text-lg font-semibold text-white">{{ formatDuration(duration) }}</div>
        <div class="text-xs text-gray-400">Total Duration</div>
      </div>
    </div>

    <!-- Quick Stats -->
    <div class="grid grid-cols-3 gap-4 mb-6">
      <div class="text-center bg-gray-800/50 rounded-md p-3">
        <div class="text-lg font-bold text-white">{{ totalExercises }}</div>
        <div class="text-xs text-gray-400">Exercises</div>
      </div>

      <div class="text-center bg-gray-800/50 rounded-md p-3">
        <div class="text-lg font-bold text-white">{{ totalSets }}</div>
        <div class="text-xs text-gray-400">Total Sets</div>
      </div>

      <div class="text-center bg-gray-800/50 rounded-md p-3">
        <div class="text-lg font-bold text-white">{{ totalVolume }}</div>
        <div class="text-xs text-gray-400">Volume (kg)</div>
      </div>
    </div>

    <!-- Exercise Details -->
    <div v-if="exercises?.length && showDetails" class="space-y-4">
      <h3 class="text-lg font-semibold text-white">Exercises Completed</h3>

      <div class="space-y-3">
        <div
          v-for="exercise in exercises"
          :key="exercise.id"
          class="bg-gray-800/40 rounded-md p-4 border border-gray-700/50"
        >
          <!-- Exercise Header -->
          <div class="flex justify-between items-start mb-3">
            <div>
              <h4 class="font-semibold text-white">{{ exercise.name }}</h4>
              <p v-if="exercise.note" class="text-gray-400 text-sm">{{ exercise.note }}</p>
            </div>

            <div class="text-right text-sm">
              <div class="text-white font-medium">{{ exercise.sets?.length || 0 }} sets</div>
              <div class="text-gray-400">{{ calculateExerciseVolume(exercise) }} kg</div>
            </div>
          </div>

          <!-- Sets -->
          <div v-if="exercise.sets?.length" class="space-y-2">
            <div
              v-for="(set, index) in exercise.sets"
              :key="`set-${index}`"
              class="flex justify-between items-center bg-gray-700/50 rounded-md p-2"
            >
              <span class="text-gray-300 text-sm">Set {{ index + 1 }}</span>
              <div class="flex items-center gap-2 text-sm">
                <span v-if="set.weight" class="text-white">{{ set.weight }} kg</span>
                <span v-if="set.weight && set.reps" class="text-gray-400">×</span>
                <span v-if="set.reps" class="text-white">{{ set.reps }} reps</span>
                <span v-if="set.duration" class="text-white">{{
                  formatDuration(set.duration)
                }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Personal Records -->
    <div v-if="personalRecords?.length" class="mt-6">
      <h3 class="text-lg font-semibold text-white mb-3">Personal Records 🎉</h3>
      <div class="space-y-2">
        <div
          v-for="pr in personalRecords"
          :key="pr.exercise"
          class="bg-yellow-900/20 border border-yellow-700/50 rounded-md p-3"
        >
          <div class="font-medium text-yellow-300">{{ pr.exercise }}</div>
          <div class="text-sm text-yellow-400">{{ pr.description }}</div>
        </div>
      </div>
    </div>

    <!-- Notes -->
    <div v-if="notes" class="mt-6 bg-gray-800/30 rounded-md p-4">
      <h3 class="text-sm font-medium text-gray-300 mb-2">Workout Notes</h3>
      <p class="text-gray-400 text-sm leading-relaxed">{{ notes }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface WorkoutSet {
  weight?: number
  reps?: number
  duration?: number
  note?: string
}

interface WorkoutExercise {
  id: number
  name: string
  note?: string
  sets?: WorkoutSet[]
}

interface PersonalRecord {
  exercise: string
  description: string
}

interface Props {
  title?: string
  date?: string | Date
  duration?: number
  exercises?: WorkoutExercise[]
  personalRecords?: PersonalRecord[]
  notes?: string
  showDetails?: boolean
  size?: 'sm' | 'md' | 'lg'
}

const props = withDefaults(defineProps<Props>(), {
  showDetails: true,
  size: 'md',
})

const containerClasses = computed(() => {
  const baseClasses = 'bg-gray-900/50 rounded-md border border-gray-700'
  const sizeClasses = {
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  }

  return [baseClasses, sizeClasses[props.size]].join(' ')
})

const totalExercises = computed(() => {
  return props.exercises?.length || 0
})

const totalSets = computed(() => {
  if (!props.exercises) return 0

  return props.exercises.reduce((total, exercise) => {
    return total + (exercise.sets?.length || 0)
  }, 0)
})

const totalVolume = computed(() => {
  if (!props.exercises) return 0

  return props.exercises.reduce((total, exercise) => {
    return total + calculateExerciseVolume(exercise)
  }, 0)
})

const calculateExerciseVolume = (exercise: WorkoutExercise): number => {
  if (!exercise.sets) return 0

  return exercise.sets.reduce((volume, set) => {
    if (set.weight && set.reps) {
      return volume + set.weight * set.reps
    }
    return volume
  }, 0)
}

const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)

  if (hours > 0) {
    return `${hours}h ${minutes}m`
  } else {
    return `${minutes}m`
  }
}

const formatDate = (date: string | Date): string => {
  const d = new Date(date)
  return d.toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}
</script>
