import type { TrainingPlan } from '@/models/TrainingPlanModel'
import type { IBaseRepository } from './IBaseRepository'

export interface ITrainingPlanRepository extends IBaseRepository<TrainingPlan> {
  getCascade(id: number): Promise<TrainingPlan | undefined>
  getAllWithAll(): Promise<TrainingPlan[]>
}
