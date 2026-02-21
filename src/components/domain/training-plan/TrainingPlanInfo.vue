<template>
  <div :class="containerClasses">
    <!-- Basic Info -->
    <div class="grid grid-cols-2 gap-4 mb-4">
      <div class="text-center">
        <div class="text-2xl font-bold text-white">{{ totalDays }}</div>
        <div class="text-xs text-gray-400">Training Days</div>
      </div>

      <div class="text-center">
        <div class="text-2xl font-bold text-white">{{ totalExercises }}</div>
        <div class="text-xs text-gray-400">Total Exercises</div>
      </div>
    </div>

    <!-- Detailed Stats -->
    <div v-if="showDetailed" class="space-y-3">
      <!-- Days breakdown -->
      <div v-if="plan?.exerciseDays?.length" class="bg-gray-800/50 rounded-md p-3">
        <h4 class="text-sm font-medium text-gray-300 mb-2">Training Days</h4>
        <div class="space-y-1">
          <div
            v-for="day in plan.exerciseDays"
            :key="day.id"
            class="flex justify-between items-center text-sm"
          >
            <span class="text-gray-400">{{ day.name }}</span>
            <span class="text-white">{{ day.exercises?.length || 0 }} exercises</span>
          </div>
        </div>
      </div>

      <!-- Activity Summary -->
      <div v-if="lastWorkout || nextWorkout" class="bg-gray-800/50 rounded-md p-3">
        <h4 class="text-sm font-medium text-gray-300 mb-2">Activity</h4>
        <div class="space-y-1 text-sm">
          <div v-if="lastWorkout" class="flex justify-between">
            <span class="text-gray-400">Last workout:</span>
            <span class="text-white">{{ formatDate(lastWorkout) }}</span>
          </div>
          <div v-if="nextWorkout" class="flex justify-between">
            <span class="text-gray-400">Next workout:</span>
            <span class="text-white">{{ formatDate(nextWorkout) }}</span>
          </div>
          <div v-if="totalWorkouts > 0" class="flex justify-between">
            <span class="text-gray-400">Total workouts:</span>
            <span class="text-white">{{ totalWorkouts }}</span>
          </div>
        </div>
      </div>

      <!-- Progress -->
      <div v-if="completionRate !== undefined" class="bg-gray-800/50 rounded-md p-3">
        <h4 class="text-sm font-medium text-gray-300 mb-2">Progress</h4>
        <div class="w-full bg-gray-700 rounded-full h-2 mb-2">
          <div
            class="bg-blue-500 h-2 rounded-full transition-all duration-300"
            :style="{ width: `${completionRate}%` }"
          />
        </div>
        <div class="text-xs text-gray-400 text-center">
          {{ Math.round(completionRate) }}% complete this week
        </div>
      </div>
    </div>

    <!-- Custom metrics slot -->
    <div v-if="$slots.metrics">
      <slot name="metrics" />
    </div>
  </div>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { computed } from 'vue'

// ======================
// TYPES & INTERFACES
// ======================
interface ExerciseDay {
  id: number
  name: string
  exercises?: Array<{ id: number }>
}

interface TrainingPlan {
  id?: number
  name?: string
  description?: string
  exerciseDays?: ExerciseDay[]
  createdAt?: string | Date
}

interface Props {
  plan?: TrainingPlan | null
  showDetailed?: boolean
  lastWorkout?: string | Date
  nextWorkout?: string | Date
  totalWorkouts?: number
  completionRate?: number
  size?: 'sm' | 'md' | 'lg'
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  showDetailed: false,
  totalWorkouts: 0,
  size: 'md',
})

// ======================
// COMPUTED
// ======================
const containerClasses = computed(() => {
  const baseClasses = 'bg-gray-900/30 rounded-lg'
  const sizeClasses = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  }

  return [baseClasses, sizeClasses[props.size]].join(' ')
})

const totalDays = computed(() => {
  return props.plan?.exerciseDays?.length || 0
})

const totalExercises = computed(() => {
  if (!props.plan?.exerciseDays) return 0

  return props.plan.exerciseDays.reduce((total, day) => {
    return total + (day.exercises?.length || 0)
  }, 0)
})

// ======================
// METHODS
// ======================
const formatDate = (date: string | Date): string => {
  const d = new Date(date)
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
}
</script>
