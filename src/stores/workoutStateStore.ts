import { defineStore } from 'pinia'
import { reactive } from 'vue'

// This store is for storing the state of users toggle selection for visibility of exercises, sets and scroll position.
// It ensures better UX during active workout to remember finished exercises or sets and quickly navigate to active exercise with saved scroll position
export const useWorkoutStateStore = defineStore(
  'workoutState',
  () => {
    type ExerciseDayId = number
    type ExerciseId = number
    type SetId = number

    const expiryDurationMs = 2 * 60 * 60 * 1000 // 2 hours
    const defaultVisibility = true
    const defaultScrollPosition = 0
    
    // state - using Record instead of Map for better serialization
    const state = reactive<
      Record<
        ExerciseDayId,
        {
          exerciseVisibility: Record<ExerciseId, boolean>
          setVisibility: Record<SetId, boolean>
          scrollPosition: number
          expiresAt: Date
        }
      >
    >({})

    // actions
    const toggleExerciseVisibility = (exerciseDayId: ExerciseDayId, exerciseId: ExerciseId) => {
      if (!state[exerciseDayId]) {
        state[exerciseDayId] = {
          exerciseVisibility: {},
          setVisibility: {},
          scrollPosition: 0,
          expiresAt: new Date(Date.now() + expiryDurationMs),
        }
      }
      state[exerciseDayId].exerciseVisibility[exerciseId] = !getExerciseVisibility(exerciseDayId, exerciseId)
      state[exerciseDayId].expiresAt = new Date(Date.now() + expiryDurationMs) // extend expiry
    }

    const toggleSetVisibility = (exerciseDayId: ExerciseDayId, setId: SetId) => {
      if (!state[exerciseDayId]) {
        state[exerciseDayId] = {
          exerciseVisibility: {},
          setVisibility: {},
          scrollPosition: 0,
          expiresAt: new Date(Date.now() + expiryDurationMs),
        }
      }
      state[exerciseDayId].setVisibility[setId] = !getSetVisibility(exerciseDayId, setId)
      state[exerciseDayId].expiresAt = new Date(Date.now() + expiryDurationMs) // extend expiry
    }

    const setScrollPosition = (exerciseDayId: ExerciseDayId, position: number) => {
      if (!state[exerciseDayId]) {
        state[exerciseDayId] = {
          exerciseVisibility: {},
          setVisibility: {},
          scrollPosition: 0,
          expiresAt: new Date(Date.now() + expiryDurationMs),
        }
      }
      state[exerciseDayId].scrollPosition = position
      state[exerciseDayId].expiresAt = new Date(Date.now() + expiryDurationMs) // extend expiry
    }

    const getExerciseVisibility = (
      exerciseDayId: ExerciseDayId,
      exerciseId: ExerciseId,
    ): boolean => {
      if (state[exerciseDayId]?.expiresAt < new Date()) {
        delete state[exerciseDayId]
        return defaultVisibility
      }
      return state[exerciseDayId]?.exerciseVisibility[exerciseId] ?? defaultVisibility
    }

    const getSetVisibility = (exerciseDayId: ExerciseDayId, setId: SetId): boolean => {
      if (state[exerciseDayId]?.expiresAt < new Date()) {
        delete state[exerciseDayId]
        return defaultVisibility
      }
      return state[exerciseDayId]?.setVisibility[setId] ?? defaultVisibility
    }

    const getScrollPosition = (exerciseDayId: ExerciseDayId): number => {
      if (state[exerciseDayId]?.expiresAt < new Date()) {
        delete state[exerciseDayId]
        return defaultScrollPosition
      }
      return state[exerciseDayId]?.scrollPosition ?? defaultScrollPosition
    }

    return {
      // state
      state,
      // actions
      toggleExerciseVisibility,
      getExerciseVisibility,
      getSetVisibility,
      toggleSetVisibility,
      setScrollPosition,
      getScrollPosition,
    }
  },
  {
    persist: {
      key: 'workout-state-store',
      storage: localStorage,
      serializer: {
        serialize: (value: any) => {
          // Only need to handle Date objects - plain objects serialize fine
          const serializable = Object.fromEntries(
            Object.entries(value.state).map(([key, dayData]: [string, any]) => [
              key,
              {
                ...dayData,
                expiresAt: dayData.expiresAt.toISOString(), // Convert Date to string
              }
            ])
          )
          return JSON.stringify({ state: serializable })
        },
        deserialize: (value: string) => {
          const parsed = JSON.parse(value)
          // Convert ISO strings back to Date objects
          const state = Object.fromEntries(
            Object.entries(parsed.state).map(([key, dayData]: [string, any]) => [
              key,
              {
                ...dayData,
                expiresAt: new Date(dayData.expiresAt), // Convert string back to Date
              }
            ])
          )
          return { state }
        },
      },
    },
  },
)