import type { BodyPart } from './BodyPartModel.ts'
import type { Equipment } from './EquipmentModel.ts'
import type { Muscle } from './MuscleModel.ts'
import type { User } from './UserModel.ts'

export interface IExerciseTemplate {
  id: number
  userId?: number
  imageUrl?: string
  name: string
  description?: string
  muscles?: Muscle[]
  user?: User
  isCustom: boolean
}

export class ExerciseTemplate {
  id: number
  exerciseTemplateId?: string
  name: string
  gifUrl?: string
  targetMuscles?: Muscle[]
  secondaryMuscles?: Muscle[]
  bodyParts?: BodyPart[]
  equipments?: Equipment[]
  instructions?: string
  user?: User
  isCustom: boolean
}
