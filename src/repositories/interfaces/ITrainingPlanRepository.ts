import type { TrainingPlan } from '@/models/TrainingPlanModel'
import type { IBaseRepository } from './IBaseRepository'

export interface ITrainingPlanRepository extends IBaseRepository<TrainingPlan> {
  getWithAll(id: number): Promise<TrainingPlan | undefined>
  getAllWithAll(): Promise<TrainingPlan[]>
}
