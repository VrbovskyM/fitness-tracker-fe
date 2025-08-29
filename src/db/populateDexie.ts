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
  const exTemplateIds = await db.exerciseTemplates.bulkAdd(dbItems, { allKeys: true })

  // Map IDs back to exercises
  const exercisesWithIds = exercises.map((ex, idx) => ({
    ...ex,
    id: exTemplateIds[idx],
  }))
  seedTargetMuscleRelations(exercisesWithIds)
  seedSecondaryMuscleRelations(exercisesWithIds)
  seedEquipmentRelations(exercisesWithIds)
  seedBodyPartRelations(exercisesWithIds)
}

async function seedTargetMuscleRelations(exercises: ExerciseTemplate[]) {
  const allMuscles = await db.muscles.toArray()
  
  const relations = exercises.flatMap(({ id, targetMuscles }) => {
    if (!targetMuscles) return []
    return targetMuscles.map((muscle) => {
      console.log('Target muscle relation:', muscle)
      const dbMuscle = allMuscles.find((m) => m.name === muscle)
      return {
        exerciseTemplateId: id,
        targetMuscleId: dbMuscle ? dbMuscle.id : undefined,
      }
    })
  })
  // Filter out relations with undefined ids and cast to correct type
  await db.exerciseTemplateTargetMuscles.bulkAdd(
    relations
      .filter((r) => r.targetMuscleId !== undefined)
      .map((r) => ({
        exerciseTemplateId: r.exerciseTemplateId,
        targetMuscleId: r.targetMuscleId as number,
      })),
  )
}

async function seedSecondaryMuscleRelations(exercises: ExerciseTemplate[]) {
  const allMuscles = await db.muscles.toArray()
  const relations = exercises.flatMap(({ id, secondaryMuscles }) => {
    if (!secondaryMuscles) return []
    return secondaryMuscles.map((muscle) => {
      const dbMuscle = allMuscles.find((m) => m.name === muscle)
      return {
        exerciseTemplateId: id,
        secondaryMuscleId: dbMuscle ? dbMuscle.id : undefined,
      }
    })
  })
  await db.exerciseTemplateSecondaryMuscles.bulkAdd(
    relations
      .filter((r) => r.secondaryMuscleId !== undefined)
      .map((r) => ({
        exerciseTemplateId: r.exerciseTemplateId,
        secondaryMuscleId: r.secondaryMuscleId as number,
      })),
  )
}

async function seedEquipmentRelations(exercises: ExerciseTemplate[]) {
  const allEquipments = await db.equipments.toArray()
  const relations = exercises.flatMap(({ id, equipments }) => {
    if (!equipments) return []
    return equipments.map((equipment) => {
      const dbEquipment = allEquipments.find((e) => e.name === equipment)
      return {
        exerciseTemplateId: id,
        equipmentId: dbEquipment ? dbEquipment.id : undefined,
      }
    })
  })
  await db.exerciseTemplateEquipments.bulkAdd(
    relations
      .filter((r) => r.equipmentId !== undefined)
      .map((r) => ({
        exerciseTemplateId: r.exerciseTemplateId,
        equipmentId: r.equipmentId as number,
      })),
  )
}

async function seedBodyPartRelations(exercises: ExerciseTemplate[]) {
  const allBodyParts = await db.bodyParts.toArray()
  const relations = exercises.flatMap(({ id, bodyParts }) => {
    if (!bodyParts) return []
    return bodyParts.map((bodyPart) => {
      const dbBodyPart = allBodyParts.find((b) => b.name === bodyPart)
      return {
        exerciseTemplateId: id,
        bodyPartId: dbBodyPart ? dbBodyPart.id : undefined,
      }
    })
  })
  await db.exerciseTemplateBodyParts.bulkAdd(
    relations
      .filter((r) => r.bodyPartId !== undefined)
      .map((r) => ({
        exerciseTemplateId: r.exerciseTemplateId,
        bodyPartId: r.bodyPartId as number,
      })),
  )
}
