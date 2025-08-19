<template>
  <button
    @click="handleSelect"
    :class="[
      'flex-shrink-0 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap',
      isActive ? getSecondaryButtonColors('purple') : getSecondaryButtonColors('gray'),
    ]"
  >
    {{ day.name }}
    <span
      v-if="day.exercises && day.exercises.length > 0"
      :class="[
        'ml-2 px-1.5 py-0.5 rounded-full text-xs',
        isActive ? 'bg-purple-400/30 text-purple-200' : 'bg-gray-400/30 text-gray-300',
      ]"
    >
      {{ day.exercises.length }}
    </span>
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useTheme } from '@/composables/useTheme.ts'
import { useDaySelection } from '@/composables/useDaySelection.ts'
import type { ExerciseDay } from '@/models/ExerciseDayModel.ts'

// ===== COMPOSABLES & SERVICES =====
const { getSecondaryButtonColors } = useTheme()
const { selectDay, isActiveDay } = useDaySelection()

// ===== PROPS =====
const props = defineProps<{
  day: ExerciseDay
}>()

// ===== COMPUTED =====
const isActive = computed(() => isActiveDay(props.day.id || 0))

// ===== EVENT HANDLERS =====
const handleSelect = () => {
  selectDay(props.day.id)
}
</script>
