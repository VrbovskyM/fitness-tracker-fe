/* eslint-disable @typescript-eslint/no-unused-vars */
import { DatabaseSeeder } from '@/db/data/load.ts'
import { db } from './dexie'
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel'
import { Theme, Units } from '@/types'

export async function populateInitialData() {
  const start = performance.now()
  try {
    console.log('Populating initial data...')

    await seedUser()
    await seedMuscles()
    await seedBodyparts()
    await seedEquipments()
    await seedExerciseTemplates()
  } catch (error) {
    console.error('Error populating initial data:', error)
  } finally {
    const end = performance.now()
    console.log('Initial data population complete.')
    console.log(`Population took ${(end - start).toFixed(2)} ms.`)
  }
}

async function seedUser() {
  const userCount = await db.users.count()
  if (userCount === 0) {
    await db.users.add({
      units: Units.METRIC,
    })
    console.log('Created default user')
  }
}

async function seedMuscles() {
  const muscles = DatabaseSeeder.loadMuscles()
  await db.muscles.bulkAdd(muscles)
}

async function seedBodyparts() {
  const bodyparts = DatabaseSeeder.loadBodyParts()
  await db.bodyParts.bulkAdd(bodyparts)
}

async function seedEquipments() {
  const equipments = DatabaseSeeder.loadEquipments()
  await db.equipments.bulkAdd(equipments)
}

async function seedExerciseTemplates() {
  const exercises = await DatabaseSeeder.loadExerciseTemplates()

  const dbItems = exercises.map((ex) => {
    return {
      ...ex,
      gifUrl: ex.gifUrl,
    }
  })
  // Insert and get generated IDs
  await db.exerciseTemplates.bulkAdd(dbItems)
}
