import Dexie from 'dexie'
import { afterEach, expect, it, vi } from 'vitest'

import bodyParts from '@/db/data/bodyparts.json'
import { DatabaseSeeder } from '@/db/data/load'
import equipments from '@/db/data/equipments.json'
import templates from '@/db/data/exercises.json'
import muscles from '@/db/data/muscles.json'
import { TrackGainzDB } from '@/db/dexie'
import { Units } from '@/types'

const name = 'exercise-seed-test'
const connections: Dexie[] = []

function connect(): TrackGainzDB {
  const db = new TrackGainzDB(name)
  connections.push(db)
  return db
}

afterEach(async () => {
  for (const db of connections.splice(0)) db.close()
  await Dexie.delete(name)
})

async function checkSeed(db: TrackGainzDB): Promise<void> {
  expect(db.verno).toBe(1)
  expect(db.exerciseTemplates.schema.idxByName.uid.unique).toBe(true)
  expect(db.exerciseTemplates.schema.idxByName.imageSrc).toBeDefined()
  expect(db.exerciseTemplates.schema.idxByName.gifUrl).toBeUndefined()
  expect(await db.users.toArray()).toMatchObject([{ id: 1, units: Units.METRIC }])
  for (const [table, rows] of Object.entries({ muscles, bodyParts, equipments })) {
    expect(await db.table(table).toArray()).toEqual(rows.map((row, i) => ({ ...row, id: i + 1 })))
  }
  expect(await db.exerciseTemplates.toArray()).toEqual(
    templates.map((row, i) => ({ ...row, id: i + 1, isCustom: false })),
  )
}

it('seeds once across concurrent opens and preserves history on relaunch', async () => {
  const first = connect()
  const second = connect()
  const populated = vi.fn()
  first.on('populate', populated)
  second.on('populate', populated)
  await Promise.all([first.open(), second.open()])
  expect(populated).toHaveBeenCalledTimes(1)
  await checkSeed(second)
  const set = { id: 17, exerciseId: 5, reps: 8, weight: 30 }
  await first.table('progressData').add(set)
  first.close()
  second.close()
  const reopened = connect()
  reopened.on('populate', populated)
  await reopened.open()
  expect(populated).toHaveBeenCalledTimes(1)
  expect(await reopened.progressData.toArray()).toEqual([set])
})

it('rolls back a failed template write and retries on the next open', async () => {
  const broken = connect()
  const duplicate = { ...DatabaseSeeder.loadExerciseTemplates()[0], id: 1 }
  vi.spyOn(DatabaseSeeder, 'loadExerciseTemplates').mockReturnValueOnce([duplicate, duplicate])
  await expect(broken.open().then(() => true)).rejects.toThrow()
  const retry = connect()
  await retry.open()
  await checkSeed(retry)
})
