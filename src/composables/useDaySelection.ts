/**
 * Training Plan Day Management Composable
 * Simple way to manage active days across components
 */

import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useWorkoutStore } from '@/stores/workout'

export function useDaySelection() {
  const route = useRoute()
  const workoutStore = useWorkoutStore()

  // Get current training plan ID from route
  const trainingPlanId = computed(() => Number(route.params.id))

  // Get/Set active day for current training plan
  const activeDayId = computed({
    get: () => workoutStore.getActiveDayId(trainingPlanId.value),
    set: (dayId: number | null) => {
      if (dayId === null) {
        workoutStore.clearActiveDayId(trainingPlanId.value)
      } else {
        workoutStore.setActiveDayId(trainingPlanId.value, dayId)
      }
    },
  })

  // Helper methods
  const selectDay = (dayId: number) => {
    workoutStore.setActiveDayId(trainingPlanId.value, dayId)
  }

  const clearActiveDay = () => {
    workoutStore.clearActiveDayId(trainingPlanId.value)
  }

  const isActiveDay = (dayId: number) => {
    return workoutStore.getActiveDayId(trainingPlanId.value) === dayId
  }

  return {
    trainingPlanId: trainingPlanId.value,
    activeDayId,
    selectDay,
    clearActiveDay,
    isActiveDay,
  }
}
