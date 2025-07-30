export interface Exercise {
  id: number
  userId?: number
  imageUrl?: string
  name: string
  description?: string
  muscleGroups?: MuscleGroup[]
}
import type { User } from './UserModel';
import type { MuscleGroup } from './MuscleGroupModel.ts';

export interface ExerciseInput {
  userId?: number;
  imageUrl?: string;
  name: string;
  description?: string;
  muscleGroupIds?: number[];
}
