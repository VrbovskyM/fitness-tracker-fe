<template>
  <div class="mb-4">
    <div class="flex bg-gray-800/60 rounded-md p-1 border border-gray-700/30">
      <button
        @click="emit('tab-change', 'templates')"
        class="flex-1 px-3 py-1.5 text-sm font-medium rounded-md transition-all cursor-pointer"
        :class="
          props.activeTab === 'templates'
            ? managingExercise
              ? 'bg-purple-500 text-white'
              : 'bg-blue-500 text-white'
            : 'text-gray-300 hover:text-white'
        "
      >
        Templates
      </button>
      <button
        @click="emit('tab-change', 'workouts')"
        class="flex-1 px-3 py-1.5 text-sm font-medium rounded-md transition-all cursor-pointer"
        :class="
          props.activeTab === 'workouts'
            ? managingExercise
              ? 'bg-purple-500 text-white'
              : 'bg-blue-500 text-white'
            : 'text-gray-300 hover:text-white'
        "
      >
        Workouts
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { inject } from 'vue'
import type { Exercise } from '@/models/ExerciseModel.ts'

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  activeTab: string
}

// ======================
// PROPS
// ======================
const props = defineProps<Props>()

// ======================
// EMITS
// ======================
const emit = defineEmits<{
  'tab-change': [string]
}>()

// ======================
// PROVIDE / INJECT
// ======================
const managingExercise: Partial<Exercise> | null = inject('managingExercise', null)
</script>
