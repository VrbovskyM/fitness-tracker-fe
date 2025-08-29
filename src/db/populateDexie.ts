/* eslint-disable @typescript-eslint/no-unused-vars */
import { DatabaseSeeder } from '@/db/data/load.ts'
import { db } from './dexie'
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel'

export async function populateInitialData() {
  const start = performance.now()
  try {
    console.log('Populating initial data...')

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
  const exercises = DatabaseSeeder.loadExerciseTemplates()
  // Replace gifUrl with blob URL for each exercise
  /* const dbItems = await Promise.all(
    exercises.map(
      async ({
        targetMuscles,
        secondaryMuscles,
        equipments,
        bodyParts,
        gifUrl,
        ...dbItem
      }: ExerciseTemplate) => {
        // Load the GIF file as a blob from gifUrl (which is an https url)
        let newGifUrl = gifUrl
        try {
          if (!gifUrl) throw new Error('No gifUrl provided')
          const response = await fetch(gifUrl as string)
          if (response.ok) {
            const blob = await response.blob()

            newGifUrl = await new Promise((resolve) => {
              const reader = new FileReader()
              reader.onload = (e) => {
                const result = e.target && e.target.result
                if (typeof result === 'string') {
                  resolve(result)
                } else {
                  resolve('')
                }
              }
              reader.readAsDataURL(blob)
            })
            console.log('Created blob URL for GIF')
          } else {
            console.warn(`Could not fetch GIF from gifUrl: ${gifUrl}`)
          }
        } catch (e) {
          console.error(`Error loading GIF from gifUrl: ${gifUrl}`, e)
        }
        return {
          ...dbItem,
          gifUrl: newGifUrl,
        } as ExerciseTemplate
      },
    ),
  ) */
  const dbItems = exercises.map((ex) => {
    return {
      ...ex,
      gifUrl: ex.gifUrl,
    }
  })
  // Insert and get generated IDs
   await db.exerciseTemplates.bulkAdd(dbItems)
}
