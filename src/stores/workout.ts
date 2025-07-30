
import { defineStore } from 'pinia'
import { ref, reactive } from 'vue'
import type { WorkoutExercise } from '@/models/WorkoutExerciseModel';


export const useWorkoutStore = defineStore('workout', () => {
  // State
  const currentWorkoutExercise = ref<WorkoutExercise | null>(null)
  // Map of trainingPlanId -> activeDayId
  const activeDayIds = reactive<Record<number, number | null>>({})


  // Actions
  const setCurrentWorkoutExercise = (workoutExercise: WorkoutExercise) => {
    currentWorkoutExercise.value = { ...workoutExercise }
  }

  const updateCurrentWorkoutExercise = (updates: Partial<WorkoutExercise>) => {
    if (currentWorkoutExercise.value) {
      currentWorkoutExercise.value = {
        ...currentWorkoutExercise.value,
        ...updates
      }
    }
  }

  const clearCurrentWorkoutExercise = () => {
    currentWorkoutExercise.value = null
  }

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

  return {
    // State
    currentWorkoutExercise,
    activeDayIds,

    // Actions
    setCurrentWorkoutExercise,
    updateCurrentWorkoutExercise,
    clearCurrentWorkoutExercise,
    getActiveDayId,
    setActiveDayId,
    clearActiveDayId
  }
})