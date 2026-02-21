<template>
  <button
    @click="handleSelect"
    :class="[
      'flex-shrink-0 px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 whitespace-nowrap',
      isActive ? getSecondaryButtonColors('blue') : getSecondaryButtonColors('gray'),
    ]"
  >
    {{ day.name }}
    <span
      v-if="day.exercises && day.exercises.length > 0"
      :class="[
        'ml-2 px-1.5 py-0.5 rounded-full text-xs',
        isActive ? 'bg-blue-400/30 text-blue-200' : 'bg-gray-400/30 text-gray-300',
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
// COMPOSABLES & SERVICES
// ======================
const { getSecondaryButtonColors } = useTheme()
const { selectDay, isActiveDay } = useDaySelection()
const workoutStateStore = useWorkoutStateStore()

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
// COMPUTED
// ======================
const isActive = computed(() => isActiveDay(props.day.id || 0))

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
