import type { TrainingPlan } from '@/models/TrainingPlanModel'
import type { IBaseRepository } from './IBaseRepository'

export interface ITrainingPlanRepository extends IBaseRepository<TrainingPlan> {
  getCascade(id: number): Promise<TrainingPlan | undefined>
  getAllWithAll(): Promise<TrainingPlan[]>
  deleteFullCascade(id: number): Promise<boolean>
  deleteTillExerciseDayCascade(id: number): Promise<boolean>
  getAllWithExerciseDays(): Promise<TrainingPlan[]>
}
