import type { ExerciseDay } from '@/models/ExerciseDayModel'
import { ExerciseDayService } from '@/services/ExerciseDayService'
import { handleAsync } from '@/utils/handleAsync'
import type { AsyncOperationMessages } from '@/types'
import { normalizeModel } from '@/utils/genericHelper'

export function useExerciseDay() {
  const exerciseDayService = new ExerciseDayService()

  const createExerciseDay = async (
    exerciseDay: Omit<ExerciseDay, 'id' | 'exercises'>,
    onSuccess?: (createdDay: ExerciseDay) => void,
    messages?: AsyncOperationMessages,
  ): Promise<void> => {
    await handleAsync(
      async () => {
        const day: ExerciseDay = await exerciseDayService.create(exerciseDay)
        onSuccess?.(day)
      },
      {
        errorMessage: messages?.errorMessage ?? 'Failed to create exercise day. Please try again.',
        successMessage: messages?.successMessage ?? 'Exercise day created successfully!',
      },
    )
  }

  const updateExerciseDay = async (
    exerciseDay: Partial<ExerciseDay>,
    onSuccess?: () => void,
    messages?: AsyncOperationMessages,
  ): Promise<void> => {
    await handleAsync(
      async () => {
        await exerciseDayService.update(exerciseDay)
        onSuccess?.()
      },
      {
        errorMessage: messages?.errorMessage ?? 'Failed to update exercise day. Please try again.',
        successMessage: messages?.successMessage ?? 'Exercise day updated successfully!',
      },
    )
  }

  const deleteExerciseDay = async (
    exerciseDayId: number,
    onSuccess?: () => void,
    messages?: AsyncOperationMessages,
  ): Promise<void> => {
    await handleAsync(
      async () => {
        await exerciseDayService.delete(exerciseDayId)
        onSuccess?.()
      },
      {
        errorMessage: messages?.errorMessage ?? 'Failed to delete exercise day. Please try again.',
        successMessage: messages?.successMessage ?? 'Exercise day deleted successfully!',
      },
    )
  }

  const deleteExerciseDayWithExercises = async (
    exerciseDayId: number,
    onSuccess?: () => void,
    messages?: AsyncOperationMessages,
  ): Promise<void> => {
    await handleAsync(
      async () => {
        await exerciseDayService.deleteFullCascade(exerciseDayId)
        onSuccess?.()
      },
      {
        errorMessage: messages?.errorMessage ?? 'Failed to delete exercise day. Please try again.',
        successMessage:
          messages?.successMessage ?? 'Exercise day and exercises deleted successfully!',
      },
    )
  }

  const bulkUpdateExerciseDays = async (
    exerciseDays: ExerciseDay[],
    onSuccess?: () => void,
    messages?: AsyncOperationMessages,
  ): Promise<void> => {
    await handleAsync(
      async () => {
        const cleanDays = exerciseDays.map((day) => normalizeModel(day) as ExerciseDay)
        await exerciseDayService.bulkUpdate(cleanDays)
        onSuccess?.()
      },
      {
        errorMessage: messages?.errorMessage ?? 'Failed to update exercise days. Please try again.',
        successMessage: messages?.successMessage ?? 'Exercise days updated successfully!',
      },
    )
  }

  return {
    createExerciseDay,
    updateExerciseDay,
    deleteExerciseDay,
    deleteExerciseDayWithExercises,
    bulkUpdateExerciseDays,
  }
}
