import type { ExerciseDay } from './ExerciseDayModel.ts'

export interface ITrainingPlan {
  id: number
  name: string
  note?: string
  order: number
  exerciseDays?: ExerciseDay[]
}

export class TrainingPlan {
  id: number
  name: string
  note?: string
  order: number
  exerciseDays?: ExerciseDay[]
}
