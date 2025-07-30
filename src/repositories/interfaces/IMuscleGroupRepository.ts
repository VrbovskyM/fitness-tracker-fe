import type { MuscleGroup, MuscleGroupInput } from '@/models/MuscleGroupModel'
import type { IBaseRepository } from './IBaseRepository'

export interface IMuscleGroupRepository extends IBaseRepository<MuscleGroup, MuscleGroupInput> {}
