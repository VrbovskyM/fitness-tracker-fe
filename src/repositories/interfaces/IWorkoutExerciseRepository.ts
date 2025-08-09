import type { WorkoutExercise } from '@/models/WorkoutExerciseModel'
import type { IBaseRepository } from './IBaseRepository'

export interface IWorkoutExerciseRepository extends IBaseRepository<WorkoutExercise> {
  getCountByExerciseDayId(exerciseDayId: number): Promise<number>
  deleteFullCascade(id: string | number): Promise<boolean>
}
