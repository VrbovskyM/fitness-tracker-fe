// Dexie repository for TrainingPlan
import type { TrainingPlan, TrainingPlanInput } from '@/models/TrainingPlanModel'
import type { ITrainingPlanRepository } from '@/repositories/interfaces/ITrainingPlanRepository'
import { db } from '@/db/dexie'
import type { ExerciseDay } from '@/models/ExerciseDayModel'
import type { WorkoutExercise } from '@/models/WorkoutExerciseModel'
import type { ProgressTrack } from '@/models/ProgressTrackModel'

export class DexieTrainingPlanRepository implements ITrainingPlanRepository {
  async add(item: TrainingPlanInput): Promise<string | number | undefined> {
    const newItem = {
      name: item.name,
      note: item.note,
      order: item.order!,
    }
    return await db.trainingPlans.add(newItem)
  }

  async get(id: number): Promise<TrainingPlan | undefined> {
    return await db.trainingPlans.get(id)
  }

  async getAll(): Promise<TrainingPlan[]> {
    return await db.trainingPlans.toArray()
  }

  async update(item: Partial<TrainingPlan>): Promise<number> {
    if (!item.id) {
      throw new Error('Invalid training plan ID')
    }
    return await db.trainingPlans.update(item.id, item)
  }

  async bulkUpdate(items: Partial<TrainingPlan>[]): Promise<number> {
    const bulkUpdateItems = items.map(item => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { id, exerciseDays, ...changes } = item
      return {
        key: item.id!,
        changes: changes,
      }
    })

    return await db.trainingPlans.bulkUpdate(bulkUpdateItems)
  }

  async delete(id: number): Promise<boolean> {
    const exists = await db.trainingPlans.get(id)
    if (!exists) return false

    await db.trainingPlans.delete(id)
    return true
  }

  // Aggregate methods that handle nested data fetching
  async getAllWithAll(): Promise<TrainingPlan[]> {
    const plans = await db.trainingPlans.toArray()

    for (const plan of plans) {
      // Fetch exercise days for this training plan
      const exerciseDays = await db.exerciseDays.where('trainingPlanId').equals(plan.id).toArray()

      // For each exercise day, fetch its exercises
      for (const exerciseDay of exerciseDays) {
        const exercises = await db.workoutExercises
          .where('exerciseDayId')
          .equals(exerciseDay.id!)
          .toArray()

        // For each exercise, fetch its progress tracks
        for (const exercise of exercises) {
          exercise.progressTracks = await db.progressTracks
            .where('workoutExerciseId')
            .equals(exercise.id!)
            .toArray()
        }

        exerciseDay.exercises = exercises
      }

      plan.exerciseDays = exerciseDays
    }

    return plans
  }

  async getWithAll(id: number): Promise<TrainingPlan | undefined> {
console.log(`Fetching training plan with ID: ${id}`)
    const plan: TrainingPlan | undefined = await db.trainingPlans.get(id)
    if (!plan) return undefined

    // Fetch exercise days for this training plan
    const exerciseDays: ExerciseDay[] = await db.exerciseDays.where('trainingPlanId').equals(plan.id).toArray()

    // For each exercise day, fetch its exercises
    for (const exerciseDay of exerciseDays) {
      console.log(`Fetching exercises for exercise day with ID: ${exerciseDay.id}`)   
      const exercises: WorkoutExercise[] = await db.workoutExercises
        .where('exerciseDayId')
        .equals(exerciseDay.id!)
        .toArray()

      // For each exercise, fetch its progress tracks
      for (const exercise of exercises) {
        console.log(`Fetching progress tracks for workout exercise with ID: ${exercise.id}`)
        const progressTracks: ProgressTrack[] = await db.progressTracks
          .where('workoutExerciseId')
          .equals(exercise.id!)
          .toArray()

        exercise.progressTracks = progressTracks
      }
      exerciseDay.exercises = exercises
    }
    console.log(`Fetched ${exerciseDays.length} exercise days for training plan with ID: ${id}`)
    plan.exerciseDays = exerciseDays
    console.log(`Returning training plan with ID: ${id} and ${exerciseDays.length} exercise days`)
    return plan
  }
}
