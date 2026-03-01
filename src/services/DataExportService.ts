import type { User } from '@/models/UserModel'
import type { TrainingPlan } from '@/models/TrainingPlanModel'
import type { ExerciseDay } from '@/models/ExerciseDayModel'
import type { Exercise } from '@/models/ExerciseModel'
import type { ProgressTrack, ProgressData } from '@/models/ProgressTrackModel'
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel'
import { db } from '@/db/dexie'
import { getAppVersion } from '@/utils/genericHelper'

export const EXPORT_FORMAT_VERSION = 1
export const DB_SCHEMA_VERSION = 7

export interface ExportData {
  users: User[]
  trainingPlans: TrainingPlan[]
  exerciseDays: ExerciseDay[]
  exercises: Exercise[]
  progressTracks: ProgressTrack[]
  progressData: ProgressData[]
  exerciseTemplates: ExerciseTemplate[]
}

export interface ExportPayload {
  version: number
  schemaVersion: number
  exportedAt: string
  appVersion: string
  data: ExportData
}

export class DataExportService {
  async export(): Promise<ExportPayload> {
    const [
      users,
      trainingPlans,
      exerciseDays,
      exercises,
      progressTracks,
      progressData,
      allTemplates,
    ] = await Promise.all([
      db.users.toArray(),
      db.trainingPlans.toArray(),
      db.exerciseDays.toArray(),
      db.exercises.toArray(),
      db.progressTracks.toArray(),
      db.progressData.toArray(),
      db.exerciseTemplates.toArray(),
    ])

    const exerciseTemplates = allTemplates.filter((t) => t.isCustom)

    return {
      version: EXPORT_FORMAT_VERSION,
      schemaVersion: DB_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      appVersion: getAppVersion(),
      data: {
        users,
        trainingPlans,
        exerciseDays,
        exercises,
        progressTracks,
        progressData,
        exerciseTemplates,
      },
    }
  }
}
