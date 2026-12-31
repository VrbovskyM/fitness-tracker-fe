import catalogUids from '@/db/data/legacyTemplateUids.json'
import { DatabaseSeeder } from '@/db/data/load'
import type { IExercise } from '@/models/ExerciseModel'
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel'
import type { ExportData } from '@/services/DataExportService'

export interface ILegacyBackup {
  version: 1 | 2
  data: Omit<ExportData, 'exerciseTemplates' | 'exercises'> & {
    exerciseTemplates: (Omit<ExerciseTemplate, 'uid'> & { gifUrl?: string; exerciseId?: string })[]
    exercises: (Omit<IExercise, 'exerciseTemplateUid'> & { exerciseTemplateId: number })[]
  }
}

function withImageSource<T extends { imageSrc?: string; gifUrl?: string }>(record: T): T {
  const src = record.imageSrc ?? record.gifUrl
  if (!src && !('gifUrl' in record)) return record
  const id = src?.match(/^(?:https?:\/\/[^/]+)?\/media\/([\w-]+)\.(?:gif|webp)$/)?.[1]
  const updated = { ...record, imageSrc: id ? `/media/${id}.webp` : src }
  delete updated.gifUrl
  return updated
}

/** @deprecated Remove with legacyTemplateUids.json after both old-domain backups are verified. */
export function convertLegacyBackup({ data }: ILegacyBackup): ExportData {
  const customUids = new Map<number, string>()
  const exerciseTemplates: ExportData['exerciseTemplates'] = data.exerciseTemplates.map(
    ({ id, ...row }) => {
      delete row.exerciseId
      if (!row.isCustom || !Number.isSafeInteger(id) || id < 1 || customUids.has(id)) {
        throw new Error('Invalid custom template ID in backup')
      }
      const uid = crypto.randomUUID()
      customUids.set(id, uid)
      return { ...withImageSource(row), uid }
    },
  )
  const exercises = data.exercises.map(({ exerciseTemplateId, ...exercise }) => {
    const uid = customUids.get(exerciseTemplateId) ?? catalogUids[exerciseTemplateId - 1]
    if (!uid) throw new Error(`Unknown legacy template ID: ${exerciseTemplateId}`)
    return { ...exercise, exerciseTemplateUid: uid }
  })
  const referenced = new Set(exercises.map((exercise) => exercise.exerciseTemplateUid))
  for (const template of DatabaseSeeder.loadExerciseTemplates()) {
    if (referenced.has(template.uid)) exerciseTemplates.push(template)
  }
  return { ...data, users: data.users.map(withImageSource), exerciseTemplates, exercises }
}
