// Dexie repository for Exercise
import type { Exercise } from '@/models/ExerciseModel.ts'
import { db } from '@/db/dexie'
import type { ProgressData, ProgressTrack } from '@/models/ProgressTrackModel'
import { DexieExerciseTemplateRepository } from './DexieExerciseTemplateRepository'
import { DexieProgressTrackRepository } from './DexieProgressTrackRepository'

export class DexieExerciseRepository {
  async add(item: Exercise): Promise<string | number | undefined> {
    const trackRepo = new DexieProgressTrackRepository()
    return await db.transaction(
      'rw',
      db.exercises,
      db.progressTracks,
      db.progressData,
      async () => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { exerciseTemplate, progressTracks, ...dbItem } = item
        const exerciseId = await db.exercises.add(dbItem)

        if (progressTracks && progressTracks.length > 0) {
          for (const track of progressTracks) {
            track.exerciseId = exerciseId
            await trackRepo.add(track)
          }
        }

        return exerciseId
      },
    )
  }

  async get(id: string | number): Promise<Exercise | undefined> {
    const exerciseTemplateRepository = new DexieExerciseTemplateRepository()
    const progressTrackRepository = new DexieProgressTrackRepository()

    const exercise = await db.exercises.get(Number(id))
    if (!exercise) return undefined

    exercise.exerciseTemplate = await exerciseTemplateRepository.getById(exercise.exerciseTemplateId)
    exercise.progressTracks = await progressTrackRepository.getAllByExerciseId(exercise.id)

    return exercise
  }

  async getAll(): Promise<Exercise[]> {
    const exerciseTemplateRepository = new DexieExerciseTemplateRepository()
    const progressTrackRepository = new DexieProgressTrackRepository()

    const exercises = await db.exercises.toArray()

    for (const exercise of exercises) {
      exercise.exerciseTemplate = await exerciseTemplateRepository.getById(exercise.exerciseTemplateId)
      exercise.progressTracks = await progressTrackRepository.getAllByExerciseId(exercise.id)
    }
    return exercises
  }

  async getAllByExerciseDayId(exerciseDayId: number): Promise<Exercise[]> {
    const exerciseTemplateRepository = new DexieExerciseTemplateRepository()
    const progressTrackRepository = new DexieProgressTrackRepository()

    const exercises = await db.exercises.where('exerciseDayId').equals(exerciseDayId).toArray()

    for (const exercise of exercises) {
      exercise.exerciseTemplate = await exerciseTemplateRepository.getById(exercise.exerciseTemplateId)
      exercise.progressTracks = await progressTrackRepository.getAllByExerciseId(exercise.id)
    }

    exercises.sort((a, b) => (a.order || 0) - (b.order || 0))
    return exercises
  }

  async update(item: Partial<Exercise>): Promise<number> {
    return db.transaction(
      'rw',
      db.exercises,
      db.progressTracks,
      db.progressData,
      async () => {
        const trackRepo = new DexieProgressTrackRepository()
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { id, exerciseTemplate, progressTracks, ...dbItem } = item
        const success = await db.exercises.update(id!, dbItem)

        if (progressTracks !== undefined) {
          await trackRepo.updateProgressTracksForExercise(id!, progressTracks)
          //await this.updateProgressTracks(id!, progressTracks)
        }
        if (success === 1) {
          return id!;
        }
        return success
      },
    )
  }

  async delete(id: string | number): Promise<boolean> {
    const trackRepo = new DexieProgressTrackRepository()
    return db.transaction(
      'rw',
      db.exercises,
      db.progressTracks,
      db.progressData,
      async () => {
        const exerciseId = Number(id)
        await db.exercises.delete(exerciseId)
        await trackRepo.deleteFullCascadeByExerciseId(exerciseId)
        return true
      },
    )
  }

  async deleteFullCascadeByExerciseDayId(exerciseDayId: number): Promise<boolean> {
    const trackRepo = new DexieProgressTrackRepository()
    return db.transaction(
      'rw',
      db.exercises,
      db.progressTracks,
      db.progressData,
      async () => {
        const exercises = await db.exercises.where('exerciseDayId').equals(exerciseDayId).toArray()
        for (const exercise of exercises) {
          await trackRepo.deleteFullCascadeByExerciseId(exercise.id!)
        }
        await db.exercises.where('exerciseDayId').equals(exerciseDayId).delete()
        return true
      },
    )
  }

  async undefineExerciseDayId(exerciseDayId: number): Promise<boolean> {
    return db.transaction('rw', db.exercises, async () => {
      const exercises = await db.exercises.where('exerciseDayId').equals(exerciseDayId).toArray()
      for (const exercise of exercises) {
        await db.exercises.update(exercise.id!, { exerciseDayId: undefined })
      }
      return true
    })
  }

  async getCountByExerciseDayId(exerciseDayId: number): Promise<number> {
    return await db.exercises.where('exerciseDayId').equals(exerciseDayId).count()
  }
}
