import { db } from '@/db/dexie'
import { EXPORT_FORMAT_VERSION } from '@/services/DataExportService'
import type { ExportPayload } from '@/services/DataExportService'
import type { ILegacyBackup } from '@/services/legacyBackup'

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
  validate(payload: unknown): ExportPayload | ILegacyBackup {
    if (!payload || typeof payload !== 'object') {
      throw new Error('Invalid file format')
    }

    const p = payload as Record<string, unknown>

    if (p.version !== 1 && p.version !== 2 && p.version !== EXPORT_FORMAT_VERSION) {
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

    return payload as ExportPayload | ILegacyBackup
  }

  async import(payload: ExportPayload | ILegacyBackup): Promise<void> {
    const data =
      payload.version === EXPORT_FORMAT_VERSION
        ? payload.data
        : (await import('@/services/legacyBackup')).convertLegacyBackup(payload)
    const {
      users,
      trainingPlans,
      exerciseDays,
      exercises,
      progressTracks,
      progressData,
      exerciseTemplates,
    } = data

    const referenced = new Set(exercises.map((exercise) => exercise.exerciseTemplateUid))
    const imported = new Set<string>()
    for (const template of exerciseTemplates) {
      if (
        typeof template.isCustom !== 'boolean' ||
        (!template.isCustom && !referenced.has(template.uid)) ||
        typeof template.uid !== 'string' ||
        !template.uid.trim() ||
        imported.has(template.uid) ||
        'id' in template
      ) {
        throw new Error('Invalid exercise template in backup')
      }
      imported.add(template.uid)
    }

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
        const customTemplateIds = await db.exerciseTemplates.filter((t) => t.isCustom).primaryKeys()
        await db.exerciseTemplates.bulkDelete(customTemplateIds)
        const existing = new Set(await db.exerciseTemplates.orderBy('uid').keys())
        for (const uid of referenced) {
          if (!imported.has(uid) && !existing.has(uid)) {
            throw new Error('Backup references a missing exercise template')
          }
        }
        const toAdd = exerciseTemplates.filter((t) => t.isCustom || !existing.has(t.uid))
        await db.exerciseTemplates.bulkAdd(toAdd)

        await db.progressData.clear()
        await db.progressTracks.clear()
        await db.exercises.clear()
        await db.exerciseDays.clear()
        await db.trainingPlans.clear()

        await db.users.clear()

        if (users.length) await db.users.bulkAdd(users)
        if (trainingPlans.length) await db.trainingPlans.bulkAdd(trainingPlans)
        if (exerciseDays.length) await db.exerciseDays.bulkAdd(exerciseDays)
        if (exercises.length) await db.exercises.bulkAdd(exercises)
        if (progressTracks.length) await db.progressTracks.bulkAdd(progressTracks)
        if (progressData.length) await db.progressData.bulkAdd(progressData)
      },
    )
  }
}
