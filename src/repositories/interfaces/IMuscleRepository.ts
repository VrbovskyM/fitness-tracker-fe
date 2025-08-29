import type { Muscle } from '@/models/MuscleModel.ts'
import type { IBaseRepository } from './IBaseRepository'

export interface IMuscleGroupRepository extends IBaseRepository<Muscle> {}
