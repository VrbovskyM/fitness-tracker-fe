export interface ProgressTrack {
  id: number
  workoutExerciseId?: number
  name: string
  order: number
  progressData?: ProgressData[]

}

export interface ProgressData {
  id: number
  progressTrackId: number
  weight: number
  reps: number
  note?: string
  createdAt: Date
  updatedAt: Date
}