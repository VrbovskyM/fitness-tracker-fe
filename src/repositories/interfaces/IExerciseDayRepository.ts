import type { ExerciseDay } from '@/models/ExerciseDayModel'
import type { IBaseRepository } from './IBaseRepository'

export interface IExerciseDayRepository extends IBaseRepository<ExerciseDay> {
  getAllByTrainingPlanId(trainingPlanId: number): Promise<ExerciseDay[]>
  getAllByTrainingPlanIdWithExercises(trainingPlanId: number): Promise<ExerciseDay[]>
  deleteFullCascadeByTrainingPlanId(trainingPlanId: number): Promise<boolean>
  deleteFullCascade(dayId: number): Promise<boolean>
}
