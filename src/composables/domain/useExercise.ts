import type { Exercise } from '@/models/ExerciseModel'
import { ExerciseService } from '@/services/ExerciseService'
import { handleAsync } from '@/utils/handleAsync'
import type { AsyncOperationMessages } from '@/types'
import type { ColorMode } from '@/types'

export function useExercise() {
  const exerciseService = new ExerciseService()

  const deleteExercise = async (
    exercise: Exercise,
    onSuccess?: (exerciseId: number) => void,
    messages?: AsyncOperationMessages,
  ): Promise<void> => {
    await handleAsync(
      async () => {
        await exerciseService.delete(exercise.id)
        onSuccess?.(exercise.id)
      },
      {
        errorMessage: messages?.errorMessage ?? 'Failed to delete exercise',
        successMessage: messages?.successMessage ?? 'Exercise deleted successfully',
      },
    )
  }

  const createExercise = async (
    exercise: Partial<Exercise>,
    onSuccess?: (exerciseId: number) => void,
    messages?: AsyncOperationMessages,
  ): Promise<void> => {
    await handleAsync(
      async () => {
        const currentExerciseCount = exercise.exerciseDayId
          ? await exerciseService.getCountByExerciseDayId(exercise.exerciseDayId)
          : 999

        const newExercise = {
          exerciseTemplateUid: exercise.exerciseTemplate!.uid,
          exerciseTemplate: exercise.exerciseTemplate,
          exerciseDayId: exercise.exerciseDayId ?? undefined,
          order: currentExerciseCount + 1,
          colorMode: 'theme' as ColorMode,
          color: exercise.color || undefined,
          note: exercise.note || '',
          progressTracks: exercise.progressTracks || [],
        }

        const savedResult = await exerciseService.add(newExercise)

        if (!savedResult) {
          throw new Error('Failed to create exercise. Please try again.')
        }

        onSuccess?.(savedResult)
      },
      {
        errorMessage: messages?.errorMessage ?? 'Failed to create exercise. Please try again.',
        successMessage: messages?.successMessage ?? 'Exercise created successfully',
      },
    )
  }

  const updateExercise = async (
    exercise: Partial<Exercise>,
    onSuccess?: (exerciseId: number) => void,
    messages?: AsyncOperationMessages,
  ): Promise<void> => {
    await handleAsync(
      async () => {
        const savedResult = await exerciseService.update(exercise)

        if (!savedResult) {
          throw new Error('Failed to update exercise. Please try again.')
        }

        onSuccess?.(savedResult)
      },
      {
        errorMessage: messages?.errorMessage ?? 'Failed to update exercise. Please try again.',
        successMessage: messages?.successMessage ?? 'Exercise updated successfully',
      },
    )
  }

  return {
    deleteExercise,
    createExercise,
    updateExercise,
  }
}
