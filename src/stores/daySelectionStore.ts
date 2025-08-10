import { defineStore } from 'pinia'
import { reactive } from 'vue'

export const useDaySelectionStore = defineStore(
  'workout',
  () => {
    // State
    // Map of trainingPlanId -> activeDayId
    const activeDayIds = reactive<Record<number, number | null>>({})

    // Per-training-plan active day logic
    const getActiveDayId = (trainingPlanId: number): number | null => {
      return activeDayIds[trainingPlanId] ?? null
    }

    const setActiveDayId = (trainingPlanId: number, dayId: number) => {
      activeDayIds[trainingPlanId] = dayId
    }

    const clearActiveDayId = (trainingPlanId: number) => {
      activeDayIds[trainingPlanId] = null
    }

    // Clean up old/unused training plan data
    const cleanupTrainingPlan = (trainingPlanId: number) => {
      delete activeDayIds[trainingPlanId]
    }

    return {
      // State
      activeDayIds,

      // Actions
      getActiveDayId,
      setActiveDayId,
      clearActiveDayId,
      cleanupTrainingPlan,
    }
  },
  {
    persist: {
      key: 'workout-store',
      storage: localStorage,
    },
  },
)
