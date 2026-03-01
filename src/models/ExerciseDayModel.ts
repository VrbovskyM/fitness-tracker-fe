import type { Exercise } from './ExerciseModel.ts'

export interface IExerciseDay {
  id: number
  trainingPlanId: number
  name: string
  order: number
  weekDays?: number[]
  exercises?: Exercise[]
}

export class ExerciseDay {
  id: number
  trainingPlanId: number
  name: string
  order: number
  weekDays?: number[]
  exercises?: Exercise[]
}
