import type { ExportPayload } from '@/services/DataExportService'
import { db } from '@/db/dexie'

const REQUIRED_DATA_KEYS: (keyof ExportPayload['data'])[] = [
  'users',
  'trainingPlans',
  'exerciseDays',
  'exercises',
  'progressTracks',
  'progressData',
  'exerciseTemplates',
]

export class DataImportService {
  validate(payload: unknown): ExportPayload {
    if (!payload || typeof payload !== 'object') {
      throw new Error('Invalid file format')
    }

    const p = payload as Record<string, unknown>

    if (typeof p.version !== 'number') {
      throw new Error('Unrecognized export format')
    }

    if (!p.data || typeof p.data !== 'object') {
      throw new Error('Export file is missing required data')
    }

    const data = p.data as Record<string, unknown>

    for (const key of REQUIRED_DATA_KEYS) {
      if (!Array.isArray(data[key])) {
        throw new Error(`Corrupt export file: "${key}" is not a valid array`)
      }
    }

    return payload as ExportPayload
  }

  async import(payload: ExportPayload): Promise<void> {
    const {
      users,
      trainingPlans,
      exerciseDays,
      exercises,
      progressTracks,
      progressData,
      exerciseTemplates,
    } = payload.data

    await db.transaction(
      'rw',
      [
        db.users,
        db.trainingPlans,
        db.exerciseDays,
        db.exercises,
        db.progressTracks,
        db.progressData,
        db.exerciseTemplates,
      ],
      async () => {
        await db.progressData.clear()
        await db.progressTracks.clear()
        await db.exercises.clear()
        await db.exerciseDays.clear()
        await db.trainingPlans.clear()

        const customTemplateIds = await db.exerciseTemplates.filter((t) => t.isCustom).primaryKeys()
        await db.exerciseTemplates.bulkDelete(customTemplateIds)

        await db.users.clear()

        if (users.length) await db.users.bulkAdd(users)
        if (exerciseTemplates.length) await db.exerciseTemplates.bulkAdd(exerciseTemplates)
        if (trainingPlans.length) await db.trainingPlans.bulkAdd(trainingPlans)
        if (exerciseDays.length) await db.exerciseDays.bulkAdd(exerciseDays)
        if (exercises.length) await db.exercises.bulkAdd(exercises)
        if (progressTracks.length) await db.progressTracks.bulkAdd(progressTracks)
        if (progressData.length) await db.progressData.bulkAdd(progressData)
      },
    )
  }
}
