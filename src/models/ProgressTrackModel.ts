export interface ProgressTrack {
  id: number
  workoutExerciseId: number
  name: string
  note: string
  weight?: number | null
  reps?: number | null
}

export interface ProgressTrackInput {
  workoutExerciseId: number
  name: string
  note?: string
  weight?: number | null
  reps?: number | null
}
