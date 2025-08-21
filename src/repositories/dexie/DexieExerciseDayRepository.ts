// Dexie repository for ExerciseDay
import type { ExerciseDay } from '@/models/ExerciseDayModel'
import type { Exercise } from '@/models/ExerciseModel.ts'
import type { ProgressTrack } from '@/models/ProgressTrackModel'
import type { IExerciseDayRepository } from '@/repositories/interfaces/IExerciseDayRepository'
import { db } from '@/db/dexie'
import { DexieExerciseRepository } from './DexieExerciseRepository'

export class DexieExerciseDayRepository implements IExerciseDayRepository {
  async add(item: Partial<ExerciseDay>): Promise<number | undefined> {
    return await db.transaction('rw', db.exerciseDays, async () => {
      return await db.exerciseDays.add(item as ExerciseDay)
    })
  }

  async get(id: number): Promise<ExerciseDay | undefined> {
    const result = await db.exerciseDays.get(id)
    if (!result || !result.id) return undefined

    // Add empty exercises array as it will be populated separately
    return {
      id: result.id,
      trainingPlanId: result.trainingPlanId,
      name: result.name,
      order: result.order,
      exercises: [],
    } as ExerciseDay
  }

  async getAll(): Promise<ExerciseDay[]> {
    const results: ExerciseDay[] = await db.exerciseDays.toArray()
    // Add empty exercises array for each item as it will be populated separately
    return results
  }

  async update(item: Partial<ExerciseDay>): Promise<number> {
    if (item.id === undefined) {
      throw new Error('Invalid exercise day ID - item must have an ID')
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, exercises, ...dbItem } = item
    return await db.transaction('rw', db.exerciseDays, async () => {
      return await db.exerciseDays.update(item.id!, dbItem)
    })
  }

  async bulkUpdate(items: Partial<ExerciseDay>[]): Promise<number> {
    // Validate that all items have IDs for updating
    for (const item of items) {
      if (!item.id) {
        throw new Error('All items must have an ID for bulk update')
      }
    }

    // Transform items to Dexie's bulkUpdate format
    const bulkUpdateItems = items.map((item) => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { id, exercises, ...changes } = item
      return {
        key: id!,
        changes: changes,
      }
    })

    return await db.transaction('rw', db.exerciseDays, async () => {
      return await db.exerciseDays.bulkUpdate(bulkUpdateItems)
    })
  }

  async delete(id: number): Promise<boolean> {
    return await db.transaction('rw', db.exerciseDays, async () => {
      const exerciseRepo = new DexieExerciseRepository()
      const exists = await db.exerciseDays.get(id)
      if (!exists) return false
      await db.exerciseDays.delete(id)
      await exerciseRepo.undefineExerciseDayId(id)
      return true
    })
  }
  async getAllByTrainingPlanId(trainingPlanId: number): Promise<ExerciseDay[]> {
    const results = await db.exerciseDays.where('trainingPlanId').equals(trainingPlanId).toArray()

    return results
      .filter((item) => item.id)
      .map((item) => ({
        id: item.id,
        trainingPlanId: item.trainingPlanId,
        name: item.name,
        order: item.order,
        exercises: [],
      })) as ExerciseDay[]
  }

  async getAllByTrainingPlanIdWithExercises(trainingPlanId: number): Promise<ExerciseDay[]> {
    const exerciseDays: ExerciseDay[] = await db.exerciseDays
      .where('trainingPlanId')
      .equals(trainingPlanId)
      .toArray()

    // For each exercise day, fetch its exercises
    for (const exerciseDay of exerciseDays) {
      const exercises: Exercise[] = await db.exercises
        .where('exerciseDayId')
        .equals(exerciseDay.id!)
        .toArray()

      // For each exercise, fetch its progress tracks
      for (const exercise of exercises) {
        const progressTracks: ProgressTrack[] = await db.progressTracks
          .where('exerciseId')
          .equals(exercise.id!)
          .toArray()
        exercise.progressTracks = progressTracks
      }

      exerciseDay.exercises = exercises
    }

    return exerciseDays
  }

  async deleteFullCascadeByTrainingPlanId(trainingPlanId: number): Promise<boolean> {
    const exerciseRepo = new DexieExerciseRepository()
    return await db.transaction(
      'rw',
      db.exerciseDays,
      db.exercises,
      db.progressTracks,
      db.progressData,
      async () => {
        const exerciseDays = await db.exerciseDays
          .where('trainingPlanId')
          .equals(trainingPlanId)
          .toArray()
        for (const exerciseDay of exerciseDays) {
          await exerciseRepo.deleteFullCascadeByExerciseDayId(exerciseDay.id)
        }
        await db.exerciseDays.where('trainingPlanId').equals(trainingPlanId).delete()
        return true
      },
    )
  }

  async deleteByTrainingPlanId(trainingPlanId: number): Promise<boolean> {
    return await db.transaction('rw', db.exerciseDays, db.exercises, async () => {
      const exerciseRepo = new DexieExerciseRepository()
      const days = await db.exerciseDays.where('trainingPlanId').equals(trainingPlanId).toArray()
      for (const day of days) {
        exerciseRepo.undefineExerciseDayId(day.id)
      }
      await db.exerciseDays.where('trainingPlanId').equals(trainingPlanId).delete()

      return true
    })
  }

  async deleteFullCascade(dayId: number): Promise<boolean> {
    const exerciseRepo = new DexieExerciseRepository()
    return await db.transaction(
      'rw',
      db.exerciseDays,
      db.exercises,
      db.progressTracks,
      db.progressData,
      async () => {
        const days = await db.exerciseDays.where('id').equals(dayId).toArray()
        for (const day of days) {
          await exerciseRepo.deleteFullCascadeByExerciseDayId(day.id)
        }
        await db.exerciseDays.where('id').equals(dayId).delete()
        return true
      },
    )
  }
}
