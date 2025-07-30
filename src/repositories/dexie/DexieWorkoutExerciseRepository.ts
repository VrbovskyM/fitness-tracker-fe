// Dexie repository for WorkoutExercise
import type { WorkoutExercise, WorkoutExerciseInput } from '@/models/WorkoutExerciseModel'
import type { IWorkoutExerciseRepository } from '@/repositories/interfaces/IWorkoutExerciseRepository'
import { db } from '@/db/dexie'

export class DexieWorkoutExerciseRepository implements IWorkoutExerciseRepository {
  async add(item: WorkoutExerciseInput): Promise<string | number | undefined> {
    // Remove nested arrays/objects before storing in DB
    const { progressTracks, ...dbItem } = item
    return await db.workoutExercises.add(dbItem as any)
  }

  async get(id: string | number): Promise<WorkoutExercise | undefined> {
    const numericId = typeof id === 'string' ? parseInt(id) : id
    const result = await db.workoutExercises.get(numericId)
    if (!result || !result.id) return undefined

    // Add empty progressTracks array as it will be populated separately
    return {
      id: result.id,
      userId: result.userId,
      exerciseId: result.exerciseId,
      exerciseDayId: result.exerciseDayId,
      order: result.order,
      note: result.note,
      color: result.color,
      progressTracks: [],
    } as WorkoutExercise
  }

  async getAll(): Promise<WorkoutExercise[]> {
    const results = await db.workoutExercises.toArray()
    // Add empty progressTracks array for each item as it will be populated separately
    return results
      .filter((item) => item.id)
      .map((item) => ({
        id: item.id!,
        userId: item.userId,
        exerciseId: item.exerciseId,
        exerciseDayId: item.exerciseDayId,
        order: item.order,
        note: item.note,
        color: item.color,
        progressTracks: [],
      })) as WorkoutExercise[]
  }

  async update(id: string | number, item: Partial<WorkoutExercise>): Promise<number> {
    const numericId = typeof id === 'string' ? parseInt(id) : id
    // Remove nested arrays/objects before updating in DB
    const { progressTracks, ...dbItem } = item
    return await db.workoutExercises.update(numericId, dbItem)
  }

  async delete(id: string | number): Promise<boolean> {
    const numericId = typeof id === 'string' ? parseInt(id) : id
    const exists = await db.workoutExercises.get(numericId)
    if (!exists) return false

    await db.workoutExercises.delete(numericId)
    return true
  }
  // Implement methods using Dexie here
}
