/**
 * Training Plan Day Management Composable
 * Simple way to manage active days across components
 */

import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useDaySelectionStore } from '@/stores/daySelectionStore.ts'
import { ExerciseDayService } from '@/services/ExerciseDayService.ts'
import type { ExerciseDay } from '@/models/ExerciseDayModel.ts'

export function useDaySelection() {
  const route = useRoute()
  const daySelectionStore = useDaySelectionStore()

  // Get current training plan ID from route
  const trainingPlanId = computed(() => Number(route.params.id))

  // Get/Set active day for current training plan
  const activeDayId = computed({
    get: () => daySelectionStore.getActiveDayId(trainingPlanId.value),
    set: (dayId: number | null) => {
      if (dayId === null) {
        daySelectionStore.clearActiveDayId(trainingPlanId.value)
      } else {
        daySelectionStore.setActiveDayId(trainingPlanId.value, dayId)
      }
    },
  })

  // Helper methods
  const selectDay = (dayId: number) => {
    daySelectionStore.setActiveDayId(trainingPlanId.value, dayId)
  }
  const clearActiveDay = (trainingPlanIdNonUrl?: number) => {
    if (trainingPlanIdNonUrl) {
      daySelectionStore.clearActiveDayId(trainingPlanIdNonUrl)
    }
    daySelectionStore.clearActiveDayId(trainingPlanId.value)
  }

  const isActiveDay = (dayId: number): boolean => {
    return daySelectionStore.getActiveDayId(trainingPlanId.value) === dayId
  }

  const selectFirstDay = async () => {
    const exerciseDayService = new ExerciseDayService()
    const days = await exerciseDayService.getAllByTrainingPlanId(trainingPlanId.value)

    if (days.length > 0) {
      const firstDay = days.sort((a, b) => a.order - b.order)[0]
      daySelectionStore.setActiveDayId(trainingPlanId.value, firstDay.id)
    } else {
      daySelectionStore.clearActiveDayId(trainingPlanId.value)
    }
  }

  const selectDayForToday = (days: ExerciseDay[]) => {
    const today = new Date().getDay()
    const sorted = [...days].sort((a, b) => a.order - b.order)
    const todayDay = sorted.find((day) => day.weekDays?.includes(today))

    if (todayDay) {
      daySelectionStore.setActiveDayId(trainingPlanId.value, todayDay.id)
    } else if (sorted.length > 0) {
      daySelectionStore.setActiveDayId(trainingPlanId.value, sorted[0].id)
    } else {
      daySelectionStore.clearActiveDayId(trainingPlanId.value)
    }
  }

  const cleanupTrainingPlan = () => {
    daySelectionStore.cleanupTrainingPlan(trainingPlanId.value)
  }

  return {
    trainingPlanId: trainingPlanId.value,
    activeDayId,
    selectDay,
    clearActiveDay,
    isActiveDay,
    selectFirstDay,
    selectDayForToday,
    cleanupTrainingPlan,
  }
}
