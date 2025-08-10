import type { Exercise } from './ExerciseModel.ts'

export interface ExerciseDay {
  id: number
  trainingPlanId: number
  name: string
  order: number
  exercises?: Exercise[]
}
