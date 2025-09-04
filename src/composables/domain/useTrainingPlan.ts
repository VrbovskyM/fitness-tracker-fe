import type { TrainingPlan } from '@/models/TrainingPlanModel'
import { TrainingPlanService } from '@/services/TrainingPlanService'
import { handleAsync } from '@/utils/handleAsync'
import type { AsyncOperationMessages } from '@/types'

export function useTrainingPlan() {
  const trainingPlanService = new TrainingPlanService()

  const createTrainingPlan = async (
    trainingPlan: Partial<TrainingPlan>,
    onSuccess?: (createdPlan: TrainingPlan) => void,
    messages?: AsyncOperationMessages,
  ): Promise<void> => {
    await handleAsync(
      async () => {
        const plan = await trainingPlanService.create(trainingPlan)
        onSuccess?.(plan)
      },
      {
        errorMessage: messages?.errorMessage ?? 'Failed to create training plan',
        successMessage: messages?.successMessage ?? 'Training plan created successfully',
      },
    )
  }

  const updateTrainingPlan = async (
    trainingPlan: Partial<TrainingPlan>,
    onSuccess?: () => void,
    messages?: AsyncOperationMessages,
  ): Promise<void> => {
    await handleAsync(
      async () => {
        await trainingPlanService.update(trainingPlan)
        onSuccess?.()
      },
      {
        errorMessage: messages?.errorMessage ?? 'Failed to update training plan',
        successMessage: messages?.successMessage ?? 'Training plan updated successfully',
      },
    )
  }

  const deleteTrainingPlan = async (
    trainingPlanId: number,
    onSuccess?: () => void,
    messages?: AsyncOperationMessages,
  ): Promise<void> => {
    await handleAsync(
      async () => {
        await trainingPlanService.delete(trainingPlanId)
        onSuccess?.()
      },
      {
        errorMessage: messages?.errorMessage ?? 'Failed to delete training plan',
        successMessage: messages?.successMessage ?? 'Training plan deleted successfully',
      },
    )
  }

  const deleteTrainingPlanFullCascade = async (
    trainingPlanId: number,
    onSuccess?: () => void,
    messages?: AsyncOperationMessages,
  ): Promise<void> => {
    await handleAsync(
      async () => {
        await trainingPlanService.deleteFullCascade(trainingPlanId)
        onSuccess?.()
      },
      {
        errorMessage: messages?.errorMessage ?? 'Failed to delete training plan',
        successMessage: messages?.successMessage ?? 'Training plan deleted successfully!',
      },
    )
  }

  const deleteTrainingPlanTillExerciseDayCascade = async (
    trainingPlanId: number,
    onSuccess?: () => void,
    messages?: AsyncOperationMessages,
  ): Promise<void> => {
    await handleAsync(
      async () => {
        await trainingPlanService.deleteTillExerciseDayCascade(trainingPlanId)
        onSuccess?.()
      },
      {
        errorMessage: messages?.errorMessage ?? 'Failed to delete training plan',
        successMessage: messages?.successMessage ?? 'Training plan deleted successfully!',
      },
    )
  }

  return {
    createTrainingPlan,
    updateTrainingPlan,
    deleteTrainingPlan,
    deleteTrainingPlanFullCascade,
    deleteTrainingPlanTillExerciseDayCascade,
  }
}
