import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel'
import { ExerciseTemplateService } from '@/services/ExerciseTemplateService'
import { normalizeModel } from '@/utils/genericHelper'
import { handleAsync } from '@/utils/handleAsync'

export function useExerciseTemplate() {
  const exerciseTemplateService = new ExerciseTemplateService()

  const editExerciseTemplate = async (
    template: ExerciseTemplate,
    changes: Partial<Omit<ExerciseTemplate, 'id' | 'uid' | 'isCustom'>>,
  ): Promise<ExerciseTemplate | undefined> => {
    return handleAsync(
      async () => {
        const { id, ...data } = template
        if (template.isCustom) {
          await exerciseTemplateService.update({ id, ...changes })
          return { ...template, ...changes }
        }

        const copy = normalizeModel({ ...data, ...changes }) as typeof data
        if (Array.isArray(copy.instructions)) copy.instructions = copy.instructions.join('\n')
        return exerciseTemplateService.add(copy)
      },
      { errorMessage: 'Failed to save exercise template' },
    )
  }

  return { editExerciseTemplate }
}
