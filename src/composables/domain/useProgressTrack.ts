import type { ProgressData, ProgressTrack } from '@/models/ProgressTrackModel'
import { ProgressTrackService } from '@/services/ProgressTrackService'
import { handleAsync } from '@/utils/handleAsync'
import type { AsyncOperationMessages } from '@/types'

export function useProgressTrack() {
  const progressTrackService = new ProgressTrackService()
  const isLoading = ref(false)

  const addProgressData = async (
    progressData: ProgressData,
    onSuccess?: (data: ProgressData) => void,
    messages?: AsyncOperationMessages,
  ): Promise<void> => {
    await handleAsync(
      async () => {
        // JSON serialize/parse to remove proxy objects and functions
        const cleanData = JSON.parse(JSON.stringify(progressData))
        const id = await progressTrackService.addData(cleanData)
        progressData.id = typeof id === 'number' ? id : parseInt(id as string)
        onSuccess?.(progressData)
      },
      {
        errorMessage: messages?.errorMessage ?? 'Failed to add progress data',
        successMessage: messages?.successMessage ?? 'Progress updated successfully!',
      },
    )
  }

  const updateProgressData = async (
    progressData: ProgressData,
    onSuccess?: (data: ProgressData) => void,
    messages?: AsyncOperationMessages,
  ): Promise<void> => {
    await handleAsync(
      async () => {
        // JSON serialize/parse to remove proxy objects and functions
        const cleanData = JSON.parse(JSON.stringify(progressData))
        await progressTrackService.updateProgressData(cleanData)
        onSuccess?.(progressData)
      },
      {
        errorMessage: messages?.errorMessage ?? 'Failed to update progress data',
        successMessage: messages?.successMessage ?? 'Progress data updated successfully',
      },
    )
  }

  const deleteProgressData = async (
    progressDataId: number,
    onSuccess?: () => void,
    messages?: AsyncOperationMessages,
  ): Promise<void> => {
    await handleAsync(
      async () => {
        await progressTrackService.deleteProgressData(progressDataId)
        onSuccess?.()
      },
      {
        errorMessage: messages?.errorMessage ?? 'Failed to delete progress data',
        successMessage: messages?.successMessage ?? 'Progress data deleted successfully',
      },
    )
  }

  const getProgressTrackWithData = async (
    trackId: number,
    onSuccess?: (track: ProgressTrack | null) => void,
    messages?: AsyncOperationMessages,
  ): Promise<void> => {
    isLoading.value = true
    await handleAsync(
      async () => {
        const track = await progressTrackService.getWithAllData(trackId)
        onSuccess?.(track ?? null)
      },
      {
        isLoading,
        errorMessage: messages?.errorMessage ?? 'Failed to load progress data',
        successMessage: messages?.successMessage,
      },
    )
  }

  return {
    addProgressData,
    updateProgressData,
    deleteProgressData,
    getProgressTrackWithData,
    isLoading,
  }
}
