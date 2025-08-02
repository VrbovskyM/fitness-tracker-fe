import type { ExerciseDay } from './ExerciseDayModel.ts'

export interface TrainingPlan {
  id: number
  name: string
  note?: string
  order: number
  exerciseDays?: ExerciseDay[]
}