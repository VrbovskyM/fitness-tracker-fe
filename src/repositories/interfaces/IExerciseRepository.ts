import type { Exercise } from '@/models/ExerciseModel.ts'
import type { IBaseRepository } from './IBaseRepository'

export interface IExerciseRepository extends IBaseRepository<Exercise> {
  getCountByExerciseDayId(exerciseDayId: number): Promise<number>
  deleteFullCascade(id: string | number): Promise<boolean>
}
