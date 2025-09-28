/* eslint-disable @typescript-eslint/no-explicit-any */
import { ExerciseService } from '@/services/ExerciseService'
import { defineStore } from 'pinia'
import { reactive } from 'vue'

// This store is for storing the state of users toggle selection for visibility of exercises, tracks and scroll position.
// It ensures better UX during active workout to remember finished exercises or tracks and quickly navigate to active exercise with saved scroll position
export const useWorkoutStateStore = defineStore(
  'workoutState',
  () => {
    type ExerciseDayId = number
    type ExerciseId = number
    type TrackId = number

    const expiryDurationMs = import.meta.env.DEV ? 2000 : 2 * 60 * 60 * 1000
    const defaultVisibility = true
    const defaultScrollPosition = 0

    const exerciseService = new ExerciseService()
    // state - using Record instead of Map for better serialization
    const state = reactive<
      Record<
        ExerciseDayId,
        {
          fullVisibility?: boolean
          exerciseVisibility: Record<ExerciseId, boolean>
          trackVisibility: Record<TrackId, { visibility: boolean; updated: boolean }>
          scrollPosition: number
          expiresAt: Date
        }
      >
    >({})

    // actions
    const toggleFullVisibility = async (exerciseDayId: ExerciseDayId) => {
      await initializeStateForDay(exerciseDayId)

      state[exerciseDayId].fullVisibility = !state[exerciseDayId].fullVisibility
      state[exerciseDayId].expiresAt = new Date(Date.now() + expiryDurationMs)
      // When full visibility is toggled, set all exercises and tracks to that visibility
      const newVisibility = state[exerciseDayId].fullVisibility
      Object.keys(state[exerciseDayId].exerciseVisibility).forEach((exerciseId) => {
        state[exerciseDayId].exerciseVisibility[Number(exerciseId)] = newVisibility
      })
    }

    const toggleExerciseVisibility = (exerciseDayId: ExerciseDayId, exerciseId: ExerciseId) => {
      if (!state[exerciseDayId]) {
        state[exerciseDayId] = {
          exerciseVisibility: {},
          trackVisibility: {},
          scrollPosition: 0,
          expiresAt: new Date(Date.now() + expiryDurationMs),
        }
      }
      state[exerciseDayId].exerciseVisibility[exerciseId] = !getExerciseVisibility(
        exerciseDayId,
        exerciseId,
      )
      state[exerciseDayId].expiresAt = new Date(Date.now() + expiryDurationMs) // extend expiry
    }

    const toggleTrackVisibility = (exerciseDayId: ExerciseDayId, trackId: TrackId) => {
      if (!state[exerciseDayId]) {
        state[exerciseDayId] = {
          exerciseVisibility: {},
          trackVisibility: {},
          scrollPosition: 0,
          expiresAt: new Date(Date.now() + expiryDurationMs),
        }
      }
      if (!state[exerciseDayId].trackVisibility[trackId]) {
        initializeTrackState(exerciseDayId, trackId)
      }

      state[exerciseDayId].trackVisibility[trackId].visibility = !getTrackVisibility(
        exerciseDayId,
        trackId,
      )
      state[exerciseDayId].expiresAt = new Date(Date.now() + expiryDurationMs) // extend expiry
    }

    const setScrollPosition = (exerciseDayId: ExerciseDayId, position: number) => {
      if (!state[exerciseDayId]) {
        state[exerciseDayId] = {
          exerciseVisibility: {},
          trackVisibility: {},
          scrollPosition: 0,
          expiresAt: new Date(Date.now() + expiryDurationMs),
        }
      }
      state[exerciseDayId].scrollPosition = position
      state[exerciseDayId].expiresAt = new Date(Date.now() + expiryDurationMs) // extend expiry
    }

    const setTrackUpdated = (exerciseDayId: ExerciseDayId, trackId: TrackId, updated: boolean) => {
      if (!state[exerciseDayId]) {
        state[exerciseDayId] = {
          exerciseVisibility: {},
          trackVisibility: {},
          scrollPosition: 0,
          expiresAt: new Date(Date.now() + expiryDurationMs),
        }
      }
      if (!state[exerciseDayId].trackVisibility[trackId]) {
        initializeTrackState(exerciseDayId, trackId)
      }

      state[exerciseDayId].trackVisibility[trackId].updated = updated
      state[exerciseDayId].expiresAt = new Date(Date.now() + expiryDurationMs) // extend expiry
    }

    const getExerciseVisibility = (
      exerciseDayId: ExerciseDayId,
      exerciseId: ExerciseId,
    ): boolean => {
      if (state[exerciseDayId]?.expiresAt && state[exerciseDayId]?.expiresAt < new Date()) {
        delete state[exerciseDayId]
        return defaultVisibility
      }
      return state[exerciseDayId]?.exerciseVisibility[exerciseId] ?? defaultVisibility
    }

    const getTrackVisibility = (exerciseDayId: ExerciseDayId, trackId: TrackId): boolean => {
      if (state[exerciseDayId]?.expiresAt && state[exerciseDayId]?.expiresAt < new Date()) {
        delete state[exerciseDayId]
        return defaultVisibility
      }
      return state[exerciseDayId]?.trackVisibility[trackId]?.visibility ?? defaultVisibility
    }

    const getScrollPosition = (exerciseDayId: ExerciseDayId): number => {
      if (state[exerciseDayId]?.expiresAt < new Date()) {
        delete state[exerciseDayId]
        return defaultScrollPosition
      }
      return state[exerciseDayId]?.scrollPosition ?? defaultScrollPosition
    }

    const getTrackUpdated = (exerciseDayId: ExerciseDayId, trackId: TrackId): boolean => {
      if (state[exerciseDayId]?.expiresAt < new Date()) {
        delete state[exerciseDayId]
        return false
      }
      return state[exerciseDayId]?.trackVisibility[trackId]?.updated ?? false
    }

    // Helpers
    const initializeStateForDay = async (exerciseDayId: ExerciseDayId) => {
      if (!state[exerciseDayId]) {
        state[exerciseDayId] = {
          fullVisibility: defaultVisibility,
          exerciseVisibility: {},
          trackVisibility: {},
          scrollPosition: 0,
          expiresAt: new Date(Date.now() + expiryDurationMs),
        }
      }
      const exercises = await exerciseService.getAllByExerciseDayId(exerciseDayId)
      for (const exercise of exercises) {
        if (!(exercise.id in state[exerciseDayId].exerciseVisibility)) {
          initializeExerciseState(exerciseDayId, exercise.id)
        }
        for (const track of exercise.progressTracks ?? []) {
          if (!(track.id in state[exerciseDayId].trackVisibility)) {
            initializeTrackState(exerciseDayId, track.id)
          }
        }
      }
    }

    const initializeExerciseState = (exerciseDayId: ExerciseDayId, exerciseId: ExerciseId) => {
      if (!(exerciseId in state[exerciseDayId].exerciseVisibility)) {
        state[exerciseDayId].exerciseVisibility[exerciseId] = defaultVisibility
        state[exerciseDayId].expiresAt = new Date(Date.now() + expiryDurationMs)
      }
    }

    const initializeTrackState = (exerciseDayId: ExerciseDayId, trackId: TrackId) => {
      if (!(trackId in state[exerciseDayId].trackVisibility)) {
        state[exerciseDayId].trackVisibility[trackId] = {
          visibility: defaultVisibility,
          updated: false,
        }
        state[exerciseDayId].expiresAt = new Date(Date.now() + expiryDurationMs)
      }
    }

    return {
      // state
      state,
      // actions
      toggleFullVisibility,
      toggleExerciseVisibility,
      getExerciseVisibility,
      getTrackVisibility,
      toggleTrackVisibility,
      setScrollPosition,
      getScrollPosition,
      setTrackUpdated,
      getTrackUpdated,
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
              },
            ]),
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
              },
            ]),
          )
          return { state }
        },
      },
    },
  },
)
