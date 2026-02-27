<template>
  <button
    @click="handleSelect"
    :class="[
      'flex-shrink-0 px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 whitespace-nowrap',
      isActive ? activeClasses : inactiveClasses,
    ]"
  >
    {{ day.name }}
    <span
      v-if="day.exercises && day.exercises.length > 0"
      :class="[
        'ml-2 px-1.5 py-0.5 rounded-full text-xs',
        isActive ? 'bg-accent-subtle text-on-accent' : 'bg-muted text-secondary',
      ]"
    >
      {{ day.exercises.length }}
    </span>
  </button>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { computed } from 'vue'
import { useTheme } from '@/composables/useTheme.ts'
import { useDaySelection } from '@/composables/domain/useDaySelection.ts'
import type { ExerciseDay } from '@/models/ExerciseDayModel.ts'
import { useWorkoutStateStore } from '@/stores/workoutStateStore'

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  day: ExerciseDay
}

// ======================
// PROPS
// ======================
const props = defineProps<Props>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const { getButtonClasses } = useTheme()
const { selectDay, isActiveDay } = useDaySelection()
const workoutStateStore = useWorkoutStateStore()

// ======================
// COMPUTED
// ======================
const isActive = computed(() => isActiveDay(props.day.id || 0))

const activeClasses = computed(() => getButtonClasses('secondary', 'default'))
const inactiveClasses = computed(() => getButtonClasses('ghost', 'default'))

// ======================
// METHODS
// ======================
const handleSelect = () => {
  if (isActiveDay(props.day.id)) {
    workoutStateStore.toggleFullVisibility(props.day.id)
  }
  selectDay(props.day.id)
}
</script>
