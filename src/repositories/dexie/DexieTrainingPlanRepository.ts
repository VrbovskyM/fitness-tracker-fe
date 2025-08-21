// Dexie repository for TrainingPlan
import type { TrainingPlan } from '@/models/TrainingPlanModel'
import type { ITrainingPlanRepository } from '@/repositories/interfaces/ITrainingPlanRepository'
import { db } from '@/db/dexie'
import { type ExerciseDay } from '@/models/ExerciseDayModel'
import { DexieExerciseRepository } from './DexieExerciseRepository'
import { DexieExerciseDayRepository } from './DexieExerciseDayRepository'

export class DexieTrainingPlanRepository implements ITrainingPlanRepository {
  async add(item: Partial<TrainingPlan>): Promise<string | number | undefined> {
    return await db.transaction('rw', db.trainingPlans, async () => {
      const newItem = {
        name: item.name!,
        note: item.note,
        order: item.order!,
      }
      return await db.trainingPlans.add(newItem)
    })
  }

  async get(id: number): Promise<TrainingPlan | undefined> {
    return await db.trainingPlans.get(id)
  }

  async getAll(): Promise<TrainingPlan[]> {
    return await db.trainingPlans.toArray()
  }

  async update(item: Partial<TrainingPlan>): Promise<number> {
    return await db.transaction('rw', db.trainingPlans, async () => {
      if (!item.id) {
        throw new Error('Invalid training plan ID')
      }
      return await db.trainingPlans.update(item.id, item)
    })
  }

  async bulkUpdate(items: Partial<TrainingPlan>[]): Promise<number> {
    return await db.transaction('rw', db.trainingPlans, async () => {
      const bulkUpdateItems = items.map((item) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { id, exerciseDays, ...changes } = item
        return {
          key: item.id!,
          changes: changes,
        }
      })
      return await db.trainingPlans.bulkUpdate(bulkUpdateItems)
    })
  }

  // Aggregate methods that handle nested data fetching
  async getAllWithAll(): Promise<TrainingPlan[]> {
    const plans = await db.trainingPlans.toArray()

    for (const plan of plans) {
      // Fetch exercise days for this training plan
      const exerciseDays = await db.exerciseDays.where('trainingPlanId').equals(plan.id).toArray()
      // Initialize empty array if no exercise days found to ensure reactivity
      plan.exerciseDays = exerciseDays.length > 0 ? exerciseDays : []

      // For each exercise day, fetch its exercises
      for (const exerciseDay of plan.exerciseDays) {
        const exercises = await db.exercises
          .where('exerciseDayId')
          .equals(exerciseDay.id!)
          .toArray()

        // For each exercise, fetch its progress tracks
        for (const exercise of exercises) {
          const progressTracks = await db.progressTracks
            .where('exerciseId')
            .equals(exercise.id!)
            .toArray()

          // Sort progress tracks by order
          exercise.progressTracks = progressTracks.sort((a, b) => (a.order || 0) - (b.order || 0))
        }

        // Sort exercises by order
        exerciseDay.exercises = exercises.sort((a, b) => (a.order || 0) - (b.order || 0))
      }

      // Sort exercise days by order (they're already assigned to plan.exerciseDays)
      plan.exerciseDays.sort((a, b) => (a.order || 0) - (b.order || 0))
    }

    return plans
  }

  async getCascade(id: number): Promise<TrainingPlan | undefined> {
    const exerciseRepo = new DexieExerciseRepository()
    const plan: TrainingPlan | undefined = await db.trainingPlans.get(id)
    if (!plan) return undefined

    // Fetch exercise days for this training plan
    const exerciseDays: ExerciseDay[] = await db.exerciseDays
      .where('trainingPlanId')
      .equals(plan.id)
      .toArray()

    // Initialize empty array if no exercise days found to ensure reactivity
    plan.exerciseDays = exerciseDays.length > 0 ? exerciseDays : []

    // For each exercise day, fetch its exercises
    for (const exerciseDay of plan.exerciseDays) {
      exerciseDay.exercises = await exerciseRepo.getAllByExerciseDayId(exerciseDay.id!)
    }

    // Sort exercise days by order
    plan.exerciseDays.sort((a, b) => (a.order || 0) - (b.order || 0))
    return plan
  }

  async getAllWithExerciseDays(): Promise<TrainingPlan[]> {
    const plans = await db.trainingPlans.toArray()

    for (const plan of plans) {
      // Fetch exercise days for this training plan
      const exerciseDays = await db.exerciseDays.where('trainingPlanId').equals(plan.id).toArray()

      plan.exerciseDays = exerciseDays.length > 0 ? exerciseDays : []
      plan.exerciseDays.sort((a, b) => (a.order || 0) - (b.order || 0))
    }

    return plans
  }

  async deleteFullCascade(id: number): Promise<boolean> {
    const exerciseDaysRepo = new DexieExerciseDayRepository()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return await (db.transaction as any)(
      'rw',
      db.trainingPlans,
      db.exerciseDays,
      db.exercises,
      db.progressTracks,
      db.progressData,
      async () => {
        const exists = await db.trainingPlans.get(id)
        if (!exists) return false

        await db.trainingPlans.delete(id)
        await exerciseDaysRepo.deleteFullCascadeByTrainingPlanId(id)
        return true
      },
    )
  }

  async deleteTillExerciseDayCascade(id: number): Promise<boolean> {
    const exerciseDaysRepo = new DexieExerciseDayRepository()
    return await db.transaction('rw', db.trainingPlans, db.exerciseDays, db.exercises, async () => {
      const exists = await db.trainingPlans.get(id)
      if (!exists) return false

      await db.trainingPlans.delete(id)
      await exerciseDaysRepo.deleteByTrainingPlanId(id)

      return true
    })
  }
}
