import type { ExerciseTemplate } from './ExerciseTemplateModel.ts';
import type { ProgressTrack } from './ProgressTrackModel.ts';
import type { User } from './UserModel.ts';

export interface Exercise {
  id: number;
  userId?: number;
  exerciseTemplateId?: number;
  exerciseDayId?: number;
  order: number;
  note?: string;
  color?: string;
  exerciseTemplate?: ExerciseTemplate;
  progressTracks?: ProgressTrack[];
  user?: User;
}
