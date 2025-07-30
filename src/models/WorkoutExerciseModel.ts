import type { Exercise } from './ExerciseModel.ts';
import type { User } from './UserModel.ts';
import type { ProgressTrack, ProgressTrackInput } from './ProgressTrackModel.ts';

export interface WorkoutExercise {
  id: number;
  userId: number;
  exerciseId?: number;
  exerciseDayId: number;
  order: number;
  note?: string;
  color?: string;
  exercise?: Exercise;
  progressTracks?: ProgressTrack[];
}

export interface WorkoutExerciseInput {
  userId?: number;
  exerciseId?: number;
  exerciseDayId: number;
  order: number;
  note?: string;
  color?: string;
  progressTracks?: ProgressTrackInput[];
}
