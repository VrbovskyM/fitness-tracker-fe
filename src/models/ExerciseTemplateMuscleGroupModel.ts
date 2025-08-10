// Junction table model for Exercise <-> MuscleGroup many-to-many relationship
export interface ExerciseTemplateMuscleGroup {
  id: number
  exerciseTemplateId: number
  muscleGroupId: number
}
