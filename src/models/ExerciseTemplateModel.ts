import type { MuscleGroup } from './MuscleGroupModel.ts'
import type { User } from './UserModel.ts'

export interface IExerciseTemplate {
  id: number
  userId?: number
  imageUrl?: string
  name: string
  description?: string
  muscleGroups?: MuscleGroup[]
  user?: User
  isCustom: boolean
}

export class ExerciseTemplate {
  id: number
  userId?: number
  imageUrl?: string
  name: string
  description?: string
  muscleGroups?: MuscleGroup[]
  user?: User
  isCustom: boolean
}
