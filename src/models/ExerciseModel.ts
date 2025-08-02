import type { MuscleGroup } from './MuscleGroupModel.ts';
import type { User } from './UserModel.ts';

export interface Exercise {
  id: number
  userId?: number
  imageUrl?: string
  name: string
  description?: string
  muscleGroups?: MuscleGroup[],
  user?: User
}
