import type { User } from '@/models/UserModel'
import type { TrainingPlan } from '@/models/TrainingPlanModel'
import type { ExerciseDay } from '@/models/ExerciseDayModel'
import type { IExercise } from '@/models/ExerciseModel'
import type { ProgressTrack, ProgressData } from '@/models/ProgressTrackModel'
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel'
import { db } from '@/db/dexie'
import { getAppVersion } from '@/utils/genericHelper'

export const EXPORT_FORMAT_VERSION = 3
export const DB_SCHEMA_VERSION = db.verno

export interface ExportData {
  users: User[]
  trainingPlans: TrainingPlan[]
  exerciseDays: ExerciseDay[]
  exercises: IExercise[]
  progressTracks: ProgressTrack[]
  progressData: ProgressData[]
  exerciseTemplates: Omit<ExerciseTemplate, 'id'>[]
}

export interface ExportPayload {
  version: typeof EXPORT_FORMAT_VERSION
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

    const referenced = new Set(exercises.map((exercise) => exercise.exerciseTemplateUid))
    const exerciseTemplates = allTemplates
      .filter((template) => template.isCustom || referenced.has(template.uid))
      .map((template) => {
        const row: Omit<ExerciseTemplate, 'id'> & { id?: number } = { ...template }
        delete row.id
        return row
      })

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
