// Dexie repository for WorkoutExercise
import type { WorkoutExercise } from '@/models/WorkoutExerciseModel'
import type { IWorkoutExerciseRepository } from '@/repositories/interfaces/IWorkoutExerciseRepository'
import { db } from '@/db/dexie'

export class DexieWorkoutExerciseRepository implements IWorkoutExerciseRepository {
  async add(item: WorkoutExercise): Promise<string | number | undefined> {
    // Remove nested arrays/objects before storing in DB
    const { progressTracks, ...dbItem } = item
    const exerciseId = await db.workoutExercises.add(dbItem as any)
    if (progressTracks && progressTracks.length > 0) {
      for (const track of progressTracks) {
        await db.progressTracks.add({
          ...track,
          workoutExerciseId: exerciseId,
        })
      }
    }
    return exerciseId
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

  async update(item: Partial<WorkoutExercise>): Promise<number> {
    const { id, progressTracks, ...dbItem } = item
    const result = await db.workoutExercises.update(id!, dbItem)
    if (progressTracks && progressTracks.length > 0) {
      for (const track of progressTracks) {
        if (track.id) {
          const { workoutExerciseId, ...trackData } = track
          await db.progressTracks.update(track.id, {
            ...trackData,
            workoutExerciseId: id,
          })
        } else {
          // Add new progress track if no ID exists
          await db.progressTracks.add({
            ...track,
            workoutExerciseId: id,
          })
        }
      }
    }
    return result
  }

  async bulkUpdate(items: Partial<WorkoutExercise>[]): Promise<number> {
    const updates = items.map((item) => {
      const { progressTracks, ...dbItem } = item
      return [item.id, dbItem] as [number, Partial<WorkoutExercise>]
    })
    return await db.workoutExercises.bulkPut(updates)
  }

  async delete(id: string | number): Promise<boolean> {
    const numericId = typeof id === 'string' ? parseInt(id) : id
    const exists = await db.workoutExercises.get(numericId)
    if (!exists) return false

    await db.workoutExercises.delete(numericId)
    return true
  }

  async getCountByExerciseDayId(exerciseDayId: number): Promise<number> {
    return await db.workoutExercises.where('exerciseDayId').equals(exerciseDayId).count()
  }
  // Implement methods using Dexie here
}
