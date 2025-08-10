import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel.ts'
import type { IBaseRepository } from './IBaseRepository'

export interface IExerciseRepository extends IBaseRepository<ExerciseTemplate> {
  bulkAddTempData(): Promise<void>
}
