import { useFlashStore } from '@/stores/flashStore'
import { logger } from '@/utils/logger'

export async function handleAsync<T>(
  action: () => Promise<T>,
  {
    isLoading,
    successMessage,
    errorMessage,
    onError,
  }: {
    isLoading?: { value: boolean }
    error?: { value: string | null }
    successMessage?: string
    errorMessage?: string
    onError?: (err: Error | unknown) => void | Promise<void>
  } = {},
): Promise<T | undefined> {
  const flashStore = useFlashStore()
  if (isLoading) isLoading.value = true

  try {
    const result = await action()
    if (successMessage) {
      flashStore.success(successMessage)
    }
    return result
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    const stack = err instanceof Error ? err.stack : undefined

    await logger.error(errorMsg, stack, {
      actionSource: action.toString(),
      errorObj: JSON.stringify(err, Object.getOwnPropertyNames(err)),
    })

    // Execute custom error handler if provided
    if (onError) {
      await onError(err)
    }

    if (errorMessage) {
      flashStore.error(errorMessage)
    }
  } finally {
    if (isLoading) isLoading.value = false
  }
}
