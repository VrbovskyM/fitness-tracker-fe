export enum LibraryEnum {
    //Workouts
    Templates = 'templates',
    All = 'all',
    Assigned = 'assigned',
    Unassigned = 'unassigned',
    //Templates
    Workouts = 'workouts',
    System = 'system',
    Mine = 'mine'
}
export enum TemplateType {
    All = 'all',
    System = 'system',
    Mine = 'mine'
}

// Fixed to match your JSON structure: library.typeFilters.template.*
export const TemplateTypeLabels: Record<TemplateType, string> = {
  [TemplateType.All]: 'library.typeFilters.template.all',
  [TemplateType.System]: 'library.typeFilters.template.system',
  [TemplateType.Mine]: 'library.typeFilters.template.mine'
}

export enum ExerciseType {
    All = 'all',
    Assigned = 'assigned',
    Unassigned = 'unassigned'
}

// Fixed to match your JSON structure: library.typeFilters.exercise.*
export const ExerciseTypeLabels: Record<ExerciseType, string> = {
  [ExerciseType.All]: 'library.typeFilters.exercise.all',
  [ExerciseType.Assigned]: 'library.typeFilters.exercise.assigned',
  [ExerciseType.Unassigned]: 'library.typeFilters.exercise.unassigned'
}