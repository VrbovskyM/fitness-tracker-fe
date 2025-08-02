/**
 * Database Test Utilities
 * Simple helpers for managing IndexedDB in tests
 */

import { db } from '../../src/db/dexie'

/**
 * Reset the entire database - deletes all data from all tables
 */
export async function resetDatabase(): Promise<void> {
  try {
    // Ensure the database is open
    if (!db.isOpen()) {
      await db.open()
    }

    await db.transaction('rw', db.tables, async () => {
      for (const table of db.tables) {
        await table.clear()
      }
    })
  } catch (error) {
    console.warn('Database reset failed:', error)
    // Try to reopen the database if it failed
    try {
      await db.delete()
      await db.open()
    } catch (reopenError) {
      console.warn('Database reopen failed:', reopenError)
    }
  }
}

/**
 * Delete the entire database (useful for clean slate tests)
 */
export async function deleteDatabase(): Promise<void> {
  await db.delete()
  await db.open() // Reopen for next tests
}

/**
 * Seed the database with test data
 */
export async function seedDatabase(data: {
  trainingPlans?: any[]
  exerciseDays?: any[]
  exercises?: any[]
  users?: any[]
  muscleGroups?: any[]
  workoutExercises?: any[]
  progressTracks?: any[]
}): Promise<void> {
  await db.transaction('rw', db.tables, async () => {
    if (data.users) await db.users.bulkAdd(data.users)
    if (data.muscleGroups) await db.muscleGroups.bulkAdd(data.muscleGroups)
    if (data.exercises) await db.exercises.bulkAdd(data.exercises)
    if (data.trainingPlans) await db.trainingPlans.bulkAdd(data.trainingPlans)
    if (data.exerciseDays) await db.exerciseDays.bulkAdd(data.exerciseDays)
    if (data.workoutExercises) await db.workoutExercises.bulkAdd(data.workoutExercises)
    if (data.progressTracks) await db.progressTracks.bulkAdd(data.progressTracks)
  })
}

/**
 * Get all data from a specific table (useful for assertions)
 */
export async function getTableData(tableName: keyof typeof db): Promise<any[]> {
  return await (db as any)[tableName].toArray()
}

/**
 * Wait for database operations to complete
 */
export async function waitForDb(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 10))
}
