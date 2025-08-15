// Dexie repository for Exercise
import type { Exercise } from '@/models/ExerciseModel.ts'
import type { IExerciseRepository } from '@/repositories/interfaces/IExerciseRepository'
import { db } from '@/db/dexie'
import type { ProgressData, ProgressTrack } from '@/models/ProgressTrackModel'
import Dexie from 'dexie'
import { DexieExerciseTemplateRepository } from './DexieExerciseTemplateRepository'
import { DexieProgressTrackRepository } from './DexieProgressTrackRepository'

export class DexieExerciseRepository implements IExerciseRepository {
  async add(item: Exercise): Promise<string | number | undefined> {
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
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { progressData, id: tempId, ...newTrack } = track

            // Add the progress track (without progressData array)
            const trackId = await db.progressTracks.add({
              ...newTrack,
              exerciseId: exerciseId,
              progressData: [], // Empty array for the model requirement
            })

            // Add each progressData record to the progressData table
            if (progressData && progressData.length > 0) {
              for (const data of progressData) {
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                const { id: dataId, ...dataWithoutId } = data
                await db.progressData.add({
                  ...dataWithoutId,
                  progressTrackId: trackId,
                  createdAt: data.createdAt || new Date(),
                  updatedAt: data.updatedAt || new Date(),
                })
              }
            }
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

    exercise.exerciseTemplate = await exerciseTemplateRepository.get(exercise.exerciseTemplateId)
    exercise.progressTracks = await progressTrackRepository.getAllByExerciseId(exercise.id)

    return exercise
  }

  async getAll(): Promise<Exercise[]> {
    const exerciseTemplateRepository = new DexieExerciseTemplateRepository()
    const progressTrackRepository = new DexieProgressTrackRepository()

    const exercises = await db.exercises.toArray()

    for (const exercise of exercises) {
      exercise.exerciseTemplate = await exerciseTemplateRepository.get(exercise.exerciseTemplateId)
      exercise.progressTracks = await progressTrackRepository.getAllByExerciseId(exercise.id)
    }
    return exercises
  }

  async getAllByExerciseDayId(exerciseDayId: number): Promise<Exercise[]> {
    const exerciseTemplateRepository = new DexieExerciseTemplateRepository()
    const progressTrackRepository = new DexieProgressTrackRepository()

    const exercises = await db.exercises
      .where('exerciseDayId')
      .equals(exerciseDayId)
      .toArray()

    for (const exercise of exercises) {
      exercise.exerciseTemplate = await exerciseTemplateRepository.get(exercise.exerciseTemplateId)
      exercise.progressTracks = await progressTrackRepository.getAllByExerciseId(exercise.id)
    }
    
    exercises.sort((a, b) => (a.order || 0) - (b.order || 0))
    return exercises
  }

  async update(item: Partial<Exercise>): Promise<number> {
    return await db.transaction(
      'rw',
      db.exercises,
      db.progressTracks,
      db.progressData,
      async () => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { id, exerciseTemplate, progressTracks, ...dbItem } = item
        const result = await db.exercises.update(id!, dbItem)

        if (progressTracks !== undefined) {
          await this.updateProgressTracks(id!, progressTracks)
        }

        return result
      },
    )
  }

  async bulkUpdate(items: Partial<Exercise>[]): Promise<number> {
    return await db.transaction('rw', db.exercises, async () => {
      // Implement your bulk update logic here
      // For now, just return 1 for compatibility
      return 1
    })
  }

  async delete(id: string | number): Promise<boolean> {
    return await db.transaction('rw', db.exercises, async () => {
      // Implement your delete logic here
      // For now, just return true for compatibility
      return true
    })
  }

  async deleteFullCascadeByExerciseDayId(exerciseDayId: number): Promise<boolean> {
    const trackRepo = new DexieProgressTrackRepository()
    return await db.transaction('rw', db.exercises, db.progressTracks, db.progressData, async () => {
      const exercises = await db.exercises.where('exerciseDayId').equals(exerciseDayId).toArray()
      for (const exercise of exercises) {
        await trackRepo.deleteFullCascadeByExerciseId(exercise.id!)
      }
      await db.exercises.where('exerciseDayId').equals(exerciseDayId).delete()
      return true
    })
  }

  /*
    Helper methods
  */
  private async updateProgressTracks(
    exerciseId: number,
    progressTracks: ProgressTrack[],
  ): Promise<void> {
    await this.deleteRemovedTracks(progressTracks, exerciseId)

    for (const track of progressTracks) {
      const trackId = await this.upsertProgressTrack(track, exerciseId)

      if (track.progressData?.[0]) {
        await this.addProgressData(track.progressData[0], trackId)
      }
    }
  }

  private async upsertProgressTrack(track: ProgressTrack, exerciseId: number): Promise<number> {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { progressData, ...trackData } = track

    if (this.isExistingTrack(track)) {
      await db.progressTracks.update(track.id, trackData)
      return track.id
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { id: tempId, ...newTrackData } = trackData
      return await db.progressTracks.add({
        ...newTrackData,
        exerciseId,
      })
    }
  }

  private isExistingTrack(track: ProgressTrack): track is ProgressTrack & { id: number } {
    return track.id > 0
  }

  private async addProgressData(progressData: ProgressData, trackId: number): Promise<void> {
    if (!progressData) return

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id: dataId, progressTrackId: oldTrackId, ...dataWithoutId } = progressData
    console.log('Adding progress data:', dataWithoutId, 'to trackId:', trackId)
    await db.progressData.add({
      ...dataWithoutId,
      progressTrackId: trackId, // Use the actual trackId, not the one from progressData
      createdAt: new Date(),
      updatedAt: new Date(),
    })
  }

  private async deleteRemovedTracks(
    progressTracks: ProgressTrack[],
    exerciseId: number,
  ): Promise<ProgressTrack[]> {
    const existingTracks = await db.progressTracks.where('exerciseId').equals(exerciseId).toArray()

    const tracksToKeep = progressTracks.filter((track) => track.id && track.id > 0)
    const tracksToDelete = existingTracks.filter(
      (existingTrack) => !tracksToKeep.some((track) => track.id === existingTrack.id),
    )

    for (const trackToDelete of tracksToDelete) {
      // First delete all progress data associated with this track
      await db.progressData.where('progressTrackId').equals(trackToDelete.id!).delete()
      // Then delete the progress track itself
      await db.progressTracks.delete(trackToDelete.id!)
      console.log('Deleted track:', trackToDelete.id)
    }

    return tracksToKeep
  }

  async getCountByExerciseDayId(exerciseDayId: number): Promise<number> {
    return await db.exercises.where('exerciseDayId').equals(exerciseDayId).count()
  }
}
