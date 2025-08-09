import type { Exercise } from '@/models/ExerciseModel'
import type { IBaseRepository } from './IBaseRepository'

export interface IExerciseRepository extends IBaseRepository<Exercise> {
  bulkAddTempData(): Promise<void>
}
