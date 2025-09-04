import { db } from '@/db/dexie'
import { useFlashStore } from '@/stores/flashStore'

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
    if (successMessage) flashStore.success(successMessage)

    return result
  } catch (err) {
    const log = {
      message: err instanceof Error ? err.message : String(err),
      stack: err instanceof Error ? err.stack : undefined,
      errorObj: JSON.stringify(err, Object.getOwnPropertyNames(err)),
      time: new Date().toISOString(),
      actionSource: action.toString(),
    }
    await db.logs.add({ data: JSON.stringify(log) })
    // Execute custom error handler if provided
    if (onError) {
      await onError(err)
    }

    flashStore.error(errorMessage || 'An error occurred')
  } finally {
    if (isLoading) isLoading.value = false
  }
}