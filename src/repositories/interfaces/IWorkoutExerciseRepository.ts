import type { WorkoutExercise } from '@/models/WorkoutExerciseModel'
import type { IBaseRepository } from './IBaseRepository'

export interface IWorkoutExerciseRepository
  extends IBaseRepository<WorkoutExercise> {}
