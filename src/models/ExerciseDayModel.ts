import type { WorkoutExercise } from './WorkoutExerciseModel.ts'

export interface ExerciseDay {
  id: number
  trainingPlanId: number
  name: string
  order?: number
  exercises?: WorkoutExercise[]
}
