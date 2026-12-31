import { createPinia, setActivePinia } from 'pinia'
import { assert, expect, it } from 'vitest'

import { useExerciseTemplate } from '@/composables/domain/useExerciseTemplate'
import { db } from '@/db/dexie'
import { DataExportService } from '@/services/DataExportService'
import { DataImportService } from '@/services/DataImportService'
import { ExerciseService } from '@/services/ExerciseService'
import { ExerciseTemplateService } from '@/services/ExerciseTemplateService'

const importer = new DataImportService()
const exporter = new DataExportService()
const templates = new ExerciseTemplateService()
const workouts = new ExerciseService()
const upload = 'data:image/png;base64,abc'

function oldBackup(version: number): unknown {
  return {
    version,
    schemaVersion: 7,
    data: {
      users: [{ id: 1, gifUrl: upload }],
      exerciseTemplates: [
        { id: 1501, name: 'Custom', isCustom: true, gifUrl: upload },
        { id: 1502, name: 'Unused', isCustom: true, imageSrc: '/media/LMGXZn8.gif' },
        {
          id: 1503,
          name: 'Renamed',
          isCustom: true,
          exerciseId: 'trmte8s',
          gifUrl: 'https://static.exercisedb.dev/media/trmte8s.gif',
        },
      ],
      trainingPlans: [{ id: 7, name: 'Plan', order: 1 }],
      exerciseDays: [{ id: 8, name: 'Day', trainingPlanId: 7, order: 1 }],
      exercises: [
        { id: 41, exerciseTemplateId: 1, exerciseDayId: 8, order: 1 },
        { id: 42, exerciseTemplateId: 1501, exerciseDayId: 8, order: 2 },
        { id: 43, exerciseTemplateId: 1501, order: 3 },
      ],
      progressTracks: [{ id: 87, name: 'Set', exerciseId: 42, order: 1 }],
      progressData: [
        { id: 120, progressTrackId: 87, reps: 8, weight: 20 },
        { id: 121, progressTrackId: 87, reps: 10, weight: 25 },
      ],
    },
  }
}

it.each([1, 2])(
  'restores a v%i backup across catalog reordering and ID collisions',
  async (version) => {
    await db.exerciseTemplates.bulkAdd([
      { id: 1501, uid: 'new', name: 'New addition', isCustom: false },
      { id: 77, uid: 'trmte8s', name: 'Band shrug', isCustom: false },
    ])
    const legacy = importer.validate(oldBackup(version))
    await importer.import(legacy)
    const backup = await exporter.export()
    expect(backup).toMatchObject({ version: 3, schemaVersion: 1 })
    expect(backup.data.users).toEqual([{ id: 1, imageSrc: upload }])
    const [custom, unused, renamed] = backup.data.exerciseTemplates.filter((t) => t.isCustom)
    expect(backup.data.exerciseTemplates.filter((t) => !t.isCustom)).toEqual([
      { uid: 'trmte8s', name: 'Band shrug', isCustom: false },
    ])
    expect(custom).toMatchObject({ name: 'Custom', imageSrc: upload })
    expect(custom.uid).toMatch(/^[a-f0-9-]{36}$/)
    expect(unused.imageSrc).toBe('/media/LMGXZn8.webp')
    expect(renamed.imageSrc).toBe('/media/trmte8s.webp')
    expect(renamed.uid).not.toBe('trmte8s')
    expect(backup.data.exerciseTemplates.every((row) => !('id' in row))).toBe(true)
    expect(JSON.stringify(backup)).not.toMatch(/gifUrl|exerciseTemplateId|"exerciseId":"trmte8s"/)
    expect(backup.data.exercises.map((row) => row.exerciseTemplateUid)).toEqual([
      'trmte8s',
      custom.uid,
      custom.uid,
    ])
    expect(backup.data.progressData).toEqual(legacy.data.progressData)
    expect(backup.data.progressTracks).toEqual(legacy.data.progressTracks)
    expect(backup.data.exerciseDays).toEqual(legacy.data.exerciseDays)
    expect(backup.data.trainingPlans).toEqual(legacy.data.trainingPlans)
    expect(await db.exerciseTemplates.get(1501)).toMatchObject({ uid: 'new' })
    const originalId = (await workouts.get(42))!.exerciseTemplate!.id
    expect(originalId).not.toBe(1501)
    await importer.import(importer.validate(JSON.parse(JSON.stringify(backup))))
    expect((await workouts.get(42))!.exerciseTemplate!.id).not.toBe(originalId)
    expect((await workouts.get(43))!.exerciseTemplate!.uid).toBe(custom.uid)
    expect((await workouts.get(41))!.exerciseTemplate!.id).toBe(77)
    expect((await exporter.export()).data).toEqual(backup.data)
  },
)

it('stores long custom instructions without truncation', async () => {
  const instructions = 'Detailed instructions.\n'.repeat(100)
  const saved = await templates.add({ name: 'Custom', isCustom: true, instructions })
  expect((await templates.getById(saved.id))?.instructions).toBe(instructions)
})

it('copies built-ins on rename and allows deleting only unused templates', async () => {
  const builtin = { id: 1, uid: 'original', name: 'Original', isCustom: false }
  await db.exerciseTemplates.add(builtin)
  await expect(templates.update({ id: 1, name: 'Copy', isCustom: true })).rejects.toThrow('custom')
  setActivePinia(createPinia())
  const { editExerciseTemplate } = useExerciseTemplate()
  const copy = await editExerciseTemplate(builtin, { name: 'Copy' })
  assert(copy)
  expect(copy).toMatchObject({ name: 'Copy', isCustom: true })
  expect(copy.uid).not.toBe(builtin.uid)
  const renamed = await editExerciseTemplate(copy, { name: 'Renamed' })
  expect(renamed).toMatchObject({ id: copy.id, uid: copy.uid, name: 'Renamed' })
  expect(await db.exerciseTemplates.count()).toBe(2)
  const id = await workouts.add({ exerciseTemplateUid: builtin.uid, order: 1 })
  await expect(templates.delete(1)).rejects.toThrow('linked')
  await workouts.update({ id, exerciseTemplateUid: copy.uid, order: 1 })
  expect(await db.exerciseTemplates.get(1)).toEqual(builtin)
  await templates.delete(1)
  expect(await db.exerciseTemplates.get(1)).toBeUndefined()
  expect((await workouts.get(id))?.exerciseTemplate?.name).toBe('Renamed')
})

it('creates unique custom UIDs, preserves them on edit and protects linked templates', async () => {
  const first = await templates.add({ name: 'Original', isCustom: true })
  const second = await templates.add({ name: 'Copy', isCustom: true })
  expect(first.uid).not.toBe(second.uid)
  await templates.update({ id: first.id, name: 'Updated', uid: second.uid })
  const id = await workouts.add({ exerciseTemplateUid: first.uid, order: 1 })
  expect((await workouts.get(id))?.exerciseTemplate?.name).toBe('Updated')
  await expect(templates.delete(first.id)).rejects.toThrow('linked')
  await workouts.update({ id, exerciseTemplateUid: second.uid, order: 1 })
  await templates.delete(first.id)
  expect((await workouts.get(id))?.exerciseTemplate?.name).toBe('Copy')
  expect(await db.exerciseTemplates.get(first.id)).toBeUndefined()
})

it('rejects broken references, duplicate UIDs and unknown versions without replacing data', async () => {
  const saved = await templates.add({ name: 'Keep', isCustom: true })
  await workouts.add({ exerciseTemplateUid: saved.uid, order: 1 })
  const backup = await exporter.export()
  const broken = structuredClone(backup)
  broken.data.exercises[0].exerciseTemplateUid = 'missing'
  await expect(importer.import(broken)).rejects.toThrow('missing exercise template')
  const duplicate = structuredClone(backup)
  duplicate.data.exerciseTemplates.push(duplicate.data.exerciseTemplates[0])
  await expect(importer.import(duplicate)).rejects.toThrow()
  expect(() => importer.validate(oldBackup(99))).toThrow('Unrecognized')
  expect((await exporter.export()).data).toEqual(backup.data)
  expect(await db.exerciseTemplates.get(saved.id)).toMatchObject({ uid: saved.uid })
})

it('restores only built-ins needed by the imported workouts', async () => {
  await importer.import(importer.validate(oldBackup(1)))
  expect((await workouts.get(41))?.exerciseTemplate?.uid).toBe('trmte8s')
  expect(await db.exerciseTemplates.filter((row) => !row.isCustom).count()).toBe(1)
})

it('restores a referenced built-in absent from the catalog and keeps newer local definitions', async () => {
  const builtin = {
    uid: 'retired',
    name: 'Original',
    isCustom: false,
    imageSrc: '/media/retired.webp',
  }
  await db.exerciseTemplates.add({ ...builtin })
  await workouts.add({ exerciseTemplateUid: builtin.uid, order: 1 })
  await workouts.add({ exerciseTemplateUid: builtin.uid, order: 2 })
  const backup = await exporter.export()
  expect(backup.data.exerciseTemplates).toEqual([builtin])

  await db.exerciseTemplates.clear()
  await importer.import(backup)
  const restored = await db.exerciseTemplates.where('uid').equals(builtin.uid).first()
  assert(restored)
  expect(restored).toMatchObject(builtin)
  await db.exerciseTemplates.update(restored.id, { name: 'New local version' })
  await importer.import(backup)
  backup.data.exerciseTemplates = []
  await importer.import(backup)
  expect(await db.exerciseTemplates.toArray()).toEqual([{ ...restored, name: 'New local version' }])
})
