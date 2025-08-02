import type { MuscleGroup } from './MuscleGroupModel.ts';

export interface Exercise {
  id: number
  userId?: number
  imageUrl?: string
  name: string
  description?: string
  muscleGroups?: MuscleGroup[]
}

export interface ExerciseInput {
  userId?: number;
  imageUrl?: string;
  name: string;
  description?: string;
  muscleGroupIds?: number[];
}
