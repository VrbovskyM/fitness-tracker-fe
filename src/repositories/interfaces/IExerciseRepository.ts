import type { Exercise, ExerciseInput } from '@/models/ExerciseModel'
import type { IBaseRepository } from './IBaseRepository'

export interface IExerciseRepository extends IBaseRepository<Exercise, ExerciseInput> {}
