// Junction table model for Exercise <-> MuscleGroup many-to-many relationship
export interface IExerciseTemplateMuscleGroup {
  id: number
  exerciseTemplateId: number
  muscleGroupId: number
}

export class ExerciseTemplateMuscleGroup {
  id: number
  exerciseTemplateId: number
  muscleGroupId: number
}
