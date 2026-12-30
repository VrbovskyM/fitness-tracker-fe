import Dexie, { type Transaction } from 'dexie'

import { Units } from '@/types'

export async function populateInitialData(tx: Transaction): Promise<void> {
  try {
    const { DatabaseSeeder } = await Dexie.waitFor(import('@/db/data/load'))

    await tx.table('users').add({ units: Units.METRIC })
    await tx.table('muscles').bulkAdd(DatabaseSeeder.loadMuscles())
    await tx.table('bodyParts').bulkAdd(DatabaseSeeder.loadBodyParts())
    await tx.table('equipments').bulkAdd(DatabaseSeeder.loadEquipments())
    await tx.table('exerciseTemplates').bulkAdd(DatabaseSeeder.loadExerciseTemplates())
  } catch {
    tx.abort()
  }
}
