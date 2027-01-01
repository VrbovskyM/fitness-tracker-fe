<template>
  <div class="mb-4">
    <div class="flex bg-surface rounded-md p-1 border border-muted">
      <button
        @click="emit('tab-change', 'templates')"
        class="flex-1 px-3 py-1.5 text-sm font-medium rounded-md transition-all cursor-pointer"
        :class="
          props.activeTab === 'templates'
            ? isExercisePicker
              ? 'bg-accent-secondary text-on-accent'
              : 'bg-accent text-on-accent'
            : 'text-muted hover:text-primary'
        "
      >
        Templates
      </button>
      <button
        @click="emit('tab-change', 'workouts')"
        class="flex-1 px-3 py-1.5 text-sm font-medium rounded-md transition-all cursor-pointer"
        :class="
          props.activeTab === 'workouts'
            ? isExercisePicker
              ? 'bg-accent-secondary text-on-accent'
              : 'bg-accent text-on-accent'
            : 'text-muted hover:text-primary'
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
const isExercisePicker = inject('isExercisePicker', false)
</script>
