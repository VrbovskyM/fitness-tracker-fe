// Dexie repository for ExerciseDay
import type { ExerciseDay } from '@/models/ExerciseDayModel'
import type { Exercise } from '@/models/ExerciseModel.ts'
import { db } from '@/db/dexie'
import { DexieExerciseRepository } from './DexieExerciseRepository'
import { logger } from '@/utils/logger'

export class DexieExerciseDayRepository {
  async add(item: Partial<ExerciseDay>): Promise<number | undefined> {
    logger.info(
      `ExerciseDay: Adding new exercise day (name: ${item.name}, trainingPlanId: ${item.trainingPlanId}, order: ${item.order})`,
    )

    const result = await db.transaction('rw', db.exerciseDays, async () => {
      return await db.exerciseDays.add(item as ExerciseDay)
    })

    logger.info(
      `ExerciseDay: Exercise day added successfully (dayId: ${result}, name: ${item.name})`,
    )
    return result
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
    logger.info(`ExerciseDay: Updating exercise day (dayId: ${item.id}, name: ${item.name})`)

    if (item.id === undefined) {
      throw new Error('Invalid exercise day ID - item must have an ID')
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, exercises, ...dbItem } = item
    const result = await db.transaction('rw', db.exerciseDays, async () => {
      return await db.exerciseDays.update(item.id!, dbItem)
    })

    logger.info(
      `ExerciseDay: Exercise day updated successfully (dayId: ${item.id}, result: ${result})`,
    )
    return result
  }

  async bulkUpdate(items: Partial<ExerciseDay>[]): Promise<number> {
    logger.info(`ExerciseDay: Bulk updating exercise days (dayCount: ${items.length})`)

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

    const result = await db.transaction('rw', db.exerciseDays, async () => {
      return db.exerciseDays.bulkUpdate(bulkUpdateItems)
    })

    logger.info(
      `ExerciseDay: Exercise days bulk updated successfully (dayCount: ${items.length}, result: ${result})`,
    )
    return result
  }

  async delete(id: number): Promise<boolean> {
    logger.info(`ExerciseDay: Deleting exercise day (dayId: ${id})`)

    const result = await db.transaction(
      'rw',
      [db.exerciseDays, db.exercises, db.logs],
      async () => {
        const exerciseRepo = new DexieExerciseRepository()
        const exists = await db.exerciseDays.get(id)
        if (!exists) {
          logger.warn(`ExerciseDay: Exercise day not found for deletion (dayId: ${id})`)
          return false
        }
        await db.exerciseDays.delete(id)
        await exerciseRepo.undefineExerciseDayId(id)
        return true
      },
    )

    logger.info(`ExerciseDay: Exercise day deleted successfully (dayId: ${id}, result: ${result})`)
    return result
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
        exercise.progressTracks = await db.progressTracks
          .where('exerciseId')
          .equals(exercise.id!)
          .toArray()
      }
      exerciseDay.exercises = exercises
    }

    return exerciseDays
  }

  async deleteFullCascadeByTrainingPlanId(trainingPlanId: number): Promise<boolean> {
    logger.info(
      `ExerciseDay: Deleting all exercise days for training plan with full cascade (trainingPlanId: ${trainingPlanId})`,
    )

    const exerciseRepo = new DexieExerciseRepository()
    const result = await db.transaction(
      'rw',
      [db.exerciseDays, db.exercises, db.progressTracks, db.progressData, db.logs],
      async () => {
        const exerciseDays = await db.exerciseDays
          .where('trainingPlanId')
          .equals(trainingPlanId)
          .toArray()
        logger.debug(
          `ExerciseDay: Found exercise days to delete with cascade (trainingPlanId: ${trainingPlanId}, dayCount: ${exerciseDays.length})`,
        )

        for (const exerciseDay of exerciseDays) {
          await exerciseRepo.deleteFullCascadeByExerciseDayId(exerciseDay.id)
        }
        await db.exerciseDays.where('trainingPlanId').equals(trainingPlanId).delete()
        return true
      },
    )

    logger.info(
      `ExerciseDay: All exercise days deleted with full cascade successfully (trainingPlanId: ${trainingPlanId})`,
    )
    return result
  }

  async deleteByTrainingPlanId(trainingPlanId: number): Promise<boolean> {
    logger.info(
      `ExerciseDay: Deleting exercise days by training plan (unlink exercises) (trainingPlanId: ${trainingPlanId})`,
    )

    const result = await db.transaction(
      'rw',
      [db.exerciseDays, db.exercises, db.logs],
      async () => {
        const exerciseRepo = new DexieExerciseRepository()
        const days = await db.exerciseDays.where('trainingPlanId').equals(trainingPlanId).toArray()
        logger.debug(
          `ExerciseDay: Found exercise days to delete (unlink) (trainingPlanId: ${trainingPlanId}, dayCount: ${days.length})`,
        )

        for (const day of days) {
          exerciseRepo.undefineExerciseDayId(day.id)
        }
        await db.exerciseDays.where('trainingPlanId').equals(trainingPlanId).delete()

        return true
      },
    )

    logger.info(
      `ExerciseDay: Exercise days deleted by training plan successfully (trainingPlanId: ${trainingPlanId})`,
    )
    return result
  }

  async deleteFullCascade(dayId: number): Promise<boolean> {
    logger.info(`ExerciseDay: Deleting exercise day with full cascade (dayId: ${dayId})`)

    const exerciseRepo = new DexieExerciseRepository()
    const result = await db.transaction(
      'rw',
      [db.exerciseDays, db.exercises, db.progressTracks, db.progressData, db.logs],
      async () => {
        const days = await db.exerciseDays.where('id').equals(dayId).toArray()
        logger.debug(
          `ExerciseDay: Found exercise day for cascade deletion (dayId: ${dayId}, found: ${days.length > 0})`,
        )

        for (const day of days) {
          await exerciseRepo.deleteFullCascadeByExerciseDayId(day.id)
        }
        await db.exerciseDays.where('id').equals(dayId).delete()
        return true
      },
    )

    logger.info(
      `ExerciseDay: Exercise day deleted with full cascade successfully (dayId: ${dayId})`,
    )
    return result
  }
}
