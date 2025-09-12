import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel'
import { ExerciseTemplateService } from '@/services/ExerciseTemplateService'
import { normalizeModel } from '@/utils/genericHelper'
import { handleAsync } from '@/utils/handleAsync'

export function useExerciseTemplate() {
  const exerciseTemplateService = new ExerciseTemplateService()

  const createExerciseTemplate = async (
    template: Omit<ExerciseTemplate, 'id' | 'user'>,
    onSuccess?: (id: string | number | undefined) => void,
  ): Promise<void> => {
    await handleAsync(
      async () => {
        const normalizedTemplate = normalizeModel(template)
        const id = await exerciseTemplateService.add(normalizedTemplate)
        onSuccess?.(id)
      },
    )
  }
  return {
    createExerciseTemplate,
  }
}
