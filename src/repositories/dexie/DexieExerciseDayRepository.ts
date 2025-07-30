// Dexie repository for ExerciseDay
import type { ExerciseDay, ExerciseDayInput } from '@/models/ExerciseDayModel'
import type { WorkoutExercise } from '@/models/WorkoutExerciseModel'
import type { ProgressTrack } from '@/models/ProgressTrackModel'
import type { IExerciseDayRepository } from '@/repositories/interfaces/IExerciseDayRepository'
import { db } from '@/db/dexie'

export class DexieExerciseDayRepository implements IExerciseDayRepository {
  async add(item: ExerciseDayInput): Promise<number | undefined> {
    return await db.exerciseDays.add(item as any)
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
    return results;
  }
  
  async update(id: number, item: Partial<ExerciseDay>): Promise<number> {
    // Remove exercises array before updating in DB
    const { exercises, ...dbItem } = item
    return await db.exerciseDays.update(id, dbItem)
  }
  
  async delete(id: number): Promise<boolean> {
    const exists = await db.exerciseDays.get(id)
    if (!exists) return false

    await db.exerciseDays.delete(id)
    return true
  }
  async getAllByTrainingPlanId(trainingPlanId: number): Promise<ExerciseDay[]> {
    const results = await db.exerciseDays.where('trainingPlanId').equals(trainingPlanId).toArray()

    return results.filter(item => item.id).map((item) => ({
      id: item.id!,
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
      const exercises: WorkoutExercise[] = await db.workoutExercises
        .where('exerciseDayId')
        .equals(exerciseDay.id!)
        .toArray()

      // For each exercise, fetch its progress tracks
      for (const exercise of exercises) {
        const progressTracks: ProgressTrack[] = await db.progressTracks
          .where('workoutExerciseId')
          .equals(exercise.id!)
          .toArray()
        exercise.progressTracks = progressTracks
      }

      exerciseDay.exercises = exercises
    }

    return exerciseDays
  }
}
