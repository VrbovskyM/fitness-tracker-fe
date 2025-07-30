// Dexie repository for Exercise
import type { Exercise, ExerciseInput } from '@/models/ExerciseModel'
import type { IExerciseRepository } from '@/repositories/interfaces/IExerciseRepository'
import { db } from '@/db/dexie'

export class DexieExerciseRepository implements IExerciseRepository {
  async add(item: ExerciseInput): Promise<string | number | undefined> {
    // Remove muscleGroupIds and muscleGroups before storing in DB, as they're handled separately
    const { muscleGroupIds, ...dbItem } = item
    return await db.exercises.add(dbItem as any)
  }

  async get(id: string | number): Promise<Exercise | undefined> {
    const numericId = typeof id === 'string' ? parseInt(id) : id
    const result = await db.exercises.get(numericId)
    if (!result || !result.id) return undefined

    // Add empty muscleGroups array as it will be populated separately
    return {
      id: result.id,
      userId: result.userId,
      imageUrl: result.imageUrl,
      name: result.name,
      description: result.description,
      muscleGroups: [],
    } as Exercise
  }

  async getAll(): Promise<Exercise[]> {
    const results = await db.exercises.toArray()
    // Add empty muscleGroups array for each item as it will be populated separately
    return results
      .filter((item) => item.id)
      .map((item) => ({
        id: item.id!,
        userId: item.userId,
        imageUrl: item.imageUrl,
        name: item.name,
        description: item.description,
        muscleGroups: [],
      })) as Exercise[]
  }

  async update(id: string | number, item: Partial<Exercise>): Promise<number> {
    const numericId = typeof id === 'string' ? parseInt(id) : id
    // Remove muscleGroups before updating in DB
    const { muscleGroups, ...dbItem } = item
    return await db.exercises.update(numericId, dbItem)
  }

  async delete(id: string | number): Promise<boolean> {
    const numericId = typeof id === 'string' ? parseInt(id) : id
    const exists = await db.exercises.get(numericId)
    if (!exists) return false

    await db.exercises.delete(numericId)
    return true
  }
  // Implement methods using Dexie here
}
