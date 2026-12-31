import type { BodyPart } from './BodyPartModel.ts'
import type { Equipment } from './EquipmentModel.ts'
import type { Muscle } from './MuscleModel.ts'
import type { User } from './UserModel.ts'

export interface IExerciseTemplate {
  id: number
  uid: string
  userId?: number
  imageSrc?: string
  name: string
  instructions?: string
  muscles?: Muscle[]
  user?: User
  isCustom: boolean
}

export class ExerciseTemplate {
  id: number
  declare uid: string
  name: string
  imageSrc?: string
  targetMuscles?: string[]
  secondaryMuscles?: string[]
  bodyParts?: string[]
  equipments?: string[]
  instructions?: string
  user?: User
  isCustom: boolean
}
