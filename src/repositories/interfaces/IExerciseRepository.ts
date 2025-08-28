import type { Exercise } from '@/models/ExerciseModel.ts'
import type { IBaseRepository } from './IBaseRepository'

export interface IExerciseRepository extends IBaseRepository<Exercise> {
  getCountByExerciseDayId(exerciseDayId: number): Promise<number>
  deleteFullCascadeByExerciseDayId(exerciseDayId: number): Promise<boolean>
  getAllByExerciseDayId(exerciseDayId: number): Promise<Exercise[]>
}
