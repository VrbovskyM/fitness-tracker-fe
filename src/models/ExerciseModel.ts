import type { Exercise } from './ExerciseTemplateModel.ts';
import type { ProgressTrack } from './ProgressTrackModel.ts';
import type { User } from './UserModel.ts';

export interface WorkoutExercise {
  id: number;
  userId?: number;
  exerciseId?: number;
  exerciseDayId?: number;
  order: number;
  note?: string;
  color?: string;
  exercise?: Exercise;
  progressTracks?: ProgressTrack[];
  user?: User;
}
