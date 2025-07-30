import type { TrainingPlanInput, TrainingPlan } from '@/models/TrainingPlanModel'
import type { IBaseRepository } from './IBaseRepository'

export interface ITrainingPlanRepository extends IBaseRepository<TrainingPlan, TrainingPlanInput> {
  getWithAll(id: number): Promise<TrainingPlan | undefined>
  getAllWithAll(): Promise<TrainingPlan[]>
}
