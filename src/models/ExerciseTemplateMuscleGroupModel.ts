// Junction table model for Exercise <-> MuscleGroup many-to-many relationship
export interface ExerciseMuscleGroup {
  id: number
  exerciseId: number
  muscleGroupId: number
}
