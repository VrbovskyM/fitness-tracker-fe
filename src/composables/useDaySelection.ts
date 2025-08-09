/**
 * Training Plan Day Management Composable
 * Simple way to manage active days across components
 */

import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useWorkoutStore } from '@/stores/workout'
import Dexie from 'dexie'
import { DexieExerciseDayRepository } from '@/repositories/dexie/DexieExerciseDayRepository'
import { ExerciseDayService } from '@/services/ExerciseDayService'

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

  const selectFirstDay = async () => {
    const exerciseDayService = new ExerciseDayService(new DexieExerciseDayRepository())
    const days = await exerciseDayService.getAllByTrainingPlanId(trainingPlanId.value)

    if (days.length > 0) {
      const firstDay = days.sort((a, b) => a.order - b.order)[0]
      workoutStore.setActiveDayId(trainingPlanId.value, firstDay.id)
    } else {
      workoutStore.clearActiveDayId(trainingPlanId.value)
    }
  }

  const cleanupTrainingPlan = () => {
    workoutStore.cleanupTrainingPlan(trainingPlanId.value)
  }

  return {
    trainingPlanId: trainingPlanId.value,
    activeDayId,
    selectDay,
    clearActiveDay,
    isActiveDay,
    selectFirstDay,
    cleanupTrainingPlan,
  }
}
