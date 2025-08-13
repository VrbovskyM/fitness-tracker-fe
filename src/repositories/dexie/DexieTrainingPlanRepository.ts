// Dexie repository for TrainingPlan
import type { TrainingPlan } from '@/models/TrainingPlanModel'
import type { ITrainingPlanRepository } from '@/repositories/interfaces/ITrainingPlanRepository'
import { db } from '@/db/dexie'
import type { ExerciseDay } from '@/models/ExerciseDayModel'
import type { Exercise } from '@/models/ExerciseModel.ts'
import type { ProgressTrack } from '@/models/ProgressTrackModel'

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

  async delete(id: number): Promise<boolean> {
    return await db.transaction('rw', db.trainingPlans, async () => {
      const exists = await db.trainingPlans.get(id)
      if (!exists) return false

      await db.trainingPlans.delete(id)
      return true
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
      const exercises: Exercise[] = await db.exercises
        .where('exerciseDayId')
        .equals(exerciseDay.id!)
        .toArray()

      for (const exercise of exercises) {
        // Fetch exercise template
        if (exercise.exerciseTemplateId) {
          const exerciseTemplate = await db.exerciseTemplates.get(exercise.exerciseTemplateId)

          if (exerciseTemplate) {
            const exerciseMuscleGroups = await db.exerciseTemplateMuscleGroups
              .where('exerciseTemplateId')
              .equals(exerciseTemplate.id)
              .toArray()

            exerciseTemplate.muscleGroups = []
            for (const muscleGroup of exerciseMuscleGroups) {
              const muscleGroupData = await db.muscleGroups.get(muscleGroup.muscleGroupId)
              if (muscleGroupData) {
                exerciseTemplate.muscleGroups.push(muscleGroupData)
              }
            }
            exercise.exerciseTemplate = exerciseTemplate
          }
        }

        // Fetch progress tracks for this exercise
        const progressTracks: ProgressTrack[] = await db.progressTracks
          .where('exerciseId')
          .equals(exercise.id!)
          .toArray()

        for (const track of progressTracks) {
          const latestProgressData = await db.progressData
            .where('progressTrackId')
            .equals(track.id!)
            .reverse()
            .sortBy('createdAt')
            .then((records) => records[0])

          track.progressData = latestProgressData ? [latestProgressData] : []
        }
        // Sort progress tracks by order
        exercise.progressTracks = progressTracks.sort((a, b) => (a.order || 0) - (b.order || 0))
      }

      // Sort exercises by order
      exerciseDay.exercises = exercises.sort((a, b) => (a.order || 0) - (b.order || 0))
    }

    // Sort exercise days by order
    plan.exerciseDays.sort((a, b) => (a.order || 0) - (b.order || 0))
    return plan
  }
}
