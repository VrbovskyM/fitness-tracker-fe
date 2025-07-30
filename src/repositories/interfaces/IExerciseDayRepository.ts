import type { ExerciseDay, ExerciseDayInput } from '@/models/ExerciseDayModel'
import type { IBaseRepository } from './IBaseRepository'

export interface IExerciseDayRepository extends IBaseRepository<ExerciseDay, ExerciseDayInput> {
  getAllByTrainingPlanId(trainingPlanId: number): Promise<ExerciseDay[]>
  getAllByTrainingPlanIdWithExercises(trainingPlanId: number): Promise<ExerciseDay[]>
}
