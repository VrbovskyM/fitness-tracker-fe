// Dexie repository for WorkoutExercise
import type { WorkoutExercise } from '@/models/ExerciseModel.ts'
import type { IWorkoutExerciseRepository } from '@/repositories/interfaces/IWorkoutExerciseRepository'
import { db } from '@/db/dexie'
import type { ProgressData, ProgressTrack } from '@/models/ProgressTrackModel'

export class DexieExerciseRepository implements IWorkoutExerciseRepository {
  async add(item: WorkoutExercise): Promise<string | number | undefined> {
    const { exerciseTemplate, progressTracks, ...dbItem } = item
    const exerciseId = await db.workoutExercises.add(dbItem as any)

    if (progressTracks && progressTracks.length > 0) {
      for (const track of progressTracks) {
        const { progressData, id: tempId, ...newTrack } = track

        // Add the progress track (without progressData array)
        const trackId = await db.progressTracks.add({
          ...newTrack,
          workoutExerciseId: exerciseId,
          progressData: [], // Empty array for the model requirement
        })

        // Add each progressData record to the progressData table
        if (progressData && progressData.length > 0) {
          for (const data of progressData) {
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

    return results.map((item) => ({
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
    const { id, exerciseTemplate, progressTracks, ...dbItem } = item
    const result = await db.workoutExercises.update(id!, dbItem)

    if (progressTracks !== undefined) {
      await this.updateProgressTracks(id!, progressTracks)
    }

    return result
  }

  async bulkUpdate(items: Partial<WorkoutExercise>[]): Promise<number> {
    return 1
  }

  async delete(id: string | number): Promise<boolean> {
    return true
  }

  async deleteFullCascade(id: string | number): Promise<boolean> {
    let success = false
    await db.transaction('rw', db.workoutExercises, db.progressTracks, async () => {
      await db.workoutExercises.delete(Number(id))
      await db.progressTracks.where('workoutExerciseId').equals(Number(id)).delete()
      await db.progressData.where('workoutExerciseId').equals(Number(id)).delete()
      success = true
    })
    return success
  }

  /*
    Helper methods
  */
  private async updateProgressTracks(
    workoutExerciseId: number,
    progressTracks: ProgressTrack[],
  ): Promise<void> {
    await this.deleteRemovedTracks(progressTracks, workoutExerciseId)

    for (const track of progressTracks) {
      const trackId = await this.upsertProgressTrack(track, workoutExerciseId)

      if (track.progressData?.[0]) {
        await this.addProgressData(track.progressData[0], trackId)
      }
    }
  }

  private async upsertProgressTrack(
    track: ProgressTrack,
    workoutExerciseId: number,
  ): Promise<number> {
    const { progressData, ...trackData } = track

    if (this.isExistingTrack(track)) {
      await db.progressTracks.update(track.id, trackData)
      return track.id
    } else {
      const { id: tempId, ...newTrackData } = trackData
      return await db.progressTracks.add({
        ...newTrackData,
        workoutExerciseId,
      })
    }
  }

  private isExistingTrack(track: ProgressTrack): track is ProgressTrack & { id: number } {
    return track.id > 0
  }

  private async addProgressData(progressData: ProgressData, trackId: number): Promise<void> {
    if (!progressData) return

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
    progressTracks: any[],
    workoutExerciseId: number,
  ): Promise<ProgressTrack[]> {
    const existingTracks = await db.progressTracks
      .where('workoutExerciseId')
      .equals(workoutExerciseId)
      .toArray()

    const tracksToKeep = progressTracks.filter((track) => track.id && track.id > 0)
    const tracksToDelete = existingTracks.filter(
      (existingTrack) => !tracksToKeep.some((track) => track.id === existingTrack.id),
    )

    for (const trackToDelete of tracksToDelete) {
      // First delete all progress data associated with this track
      await db.progressData.where('progressTrackId').equals(trackToDelete.id!).delete()
      // Then delete the progress track itself
      await db.progressTracks.delete(trackToDelete.id!)
      console.log('Deleted track:', trackToDelete.id, )
    }

    return tracksToKeep
  }

  async getCountByExerciseDayId(exerciseDayId: number): Promise<number> {
    return await db.workoutExercises.where('exerciseDayId').equals(exerciseDayId).count()
  }
}
