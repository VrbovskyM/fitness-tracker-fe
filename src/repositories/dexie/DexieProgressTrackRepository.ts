/* eslint-disable @typescript-eslint/no-unused-vars */
// Dexie repository for ProgressTrack
import type { ProgressData, ProgressTrack } from '@/models/ProgressTrackModel'
import { db } from '@/db/dexie'
import { logger } from '@/utils/logger'

export class DexieProgressTrackRepository {
  onTrackDeleted(callback: (id: number) => void): void {
    db.progressTracks.hook('deleting', (id, _track, transaction) => {
      transaction.on('complete', () => callback(id))
    })
  }

  async add(item: Partial<ProgressTrack>): Promise<string | number | undefined> {
    logger.info(`ProgressTrack: Adding new progress track (exerciseId: ${item.exerciseId})`)

    const result = await db.transaction('rw', [db.progressTracks, db.progressData], async () => {
       
      const { progressData, id: tempId, ...trackData } = item
      const trackId = await db.progressTracks.add(trackData as Omit<ProgressTrack, 'id'>)

      if (progressData && progressData.length > 0) {
        for (const data of progressData) {
          await this.addData({
            ...data,
            progressTrackId: trackId,
          })
        }
      }

      return trackId
    })

    logger.info(
      `ProgressTrack: Progress track added successfully (trackId: ${result}, exerciseId: ${item.exerciseId})`,
    )
    return result
  }

  async addData(progressData: Partial<ProgressData>): Promise<string | number | undefined> {
    logger.debug(
      `ProgressTrack: Adding progress data entry (progressTrackId: ${progressData.progressTrackId}, weight: ${progressData.weight}, reps: ${progressData.reps})`,
    )

    return await db.progressData.add({
      progressTrackId: progressData.progressTrackId!,
      weight: progressData.weight!,
      reps: progressData.reps!,
      note: progressData.note,
      createdAt: progressData.createdAt || new Date(),
      updatedAt: progressData.updatedAt || new Date(),
    })
  }

  async get(id: string | number): Promise<ProgressTrack | undefined> {
    const numericId = typeof id === 'string' ? parseInt(id) : id

    const progressTrack = await db.progressTracks.get(numericId)
    if (!progressTrack) return undefined

    progressTrack.progressData = await this.getLatestProgressData(progressTrack.id!)

    return progressTrack
  }

  async getAll(): Promise<ProgressTrack[]> {
    const progressTracks = await db.progressTracks.toArray()

    for (const track of progressTracks) {
      track.progressData = await this.getLatestProgressData(track.id!)
    }

    return progressTracks
  }

  async getWithAllData(id: number): Promise<ProgressTrack | undefined> {
    const progressTrack = await this.get(id)
    if (!progressTrack) return undefined

    progressTrack.progressData = await db.progressData
      .where('progressTrackId')
      .equals(progressTrack.id!)
      .reverse()
      .sortBy('createdAt')
    return progressTrack
  }

  async getByExerciseIdWithAllData(exerciseId: number): Promise<ProgressTrack[]> {
    const progressTracks = await db.progressTracks.where('exerciseId').equals(exerciseId).toArray()
    for (const track of progressTracks) {
      track.progressData = await db.progressData
        .where('progressTrackId')
        .equals(track.id)
        .reverse()
        .sortBy('createdAt')
    }
    return progressTracks
  }

  async getAllByExerciseId(exerciseId: number): Promise<ProgressTrack[]> {
    const progressTracks = await db.progressTracks.where('exerciseId').equals(exerciseId).toArray()
    for (const track of progressTracks) {
      track.progressData = await this.getLatestProgressData(track.id!)
    }

    progressTracks.sort((a, b) => a.order - b.order)
    return progressTracks
  }

  async update(progressTrack: Partial<ProgressTrack>): Promise<void> {
    logger.info(`ProgressTrack: Updating progress track (trackId: ${progressTrack.id})`)

    await db.transaction('rw', [db.progressTracks, db.progressData, db.logs], async () => {
      const { progressData, ...rest } = progressTrack
      await db.progressTracks.update(rest.id!, rest)
      if (progressData && progressData.length > 0) {
        const { updatedAt, ...rest } = progressData[0]
        await db.progressData.update(progressData[0].id, {
          ...rest,
          updatedAt: updatedAt || new Date(),
        })
      }
    })

    logger.info(`ProgressTrack: Progress track updated successfully (trackId: ${progressTrack.id})`)
  }

  async updateProgressData(progressData: Partial<ProgressData>): Promise<void> {
    logger.debug(
      `ProgressTrack: Updating progress data entry (dataId: ${progressData.id}, progressTrackId: ${progressData.progressTrackId})`,
    )

    await db.transaction('rw', db.progressData, async () => {
      await db.progressData.update(progressData.id!, progressData)
    })
  }

  async deleteProgressData(id: number): Promise<void> {
    logger.debug(`ProgressTrack: Deleting progress data entry (dataId: ${id})`)

    if (id <= 0) throw new Error('Invalid ID')
    await db.transaction('rw', db.progressData, async () => {
      await db.progressData.delete(id)
    })
  }

  async updateProgressTracksForExercise(
    exerciseId: number,
    progressTracks: ProgressTrack[],
  ): Promise<void> {
    logger.info(
      `ProgressTrack: Updating progress tracks for exercise (exerciseId: ${exerciseId}, trackCount: ${progressTracks.length})`,
    )

    await db.transaction('rw', [db.progressTracks, db.progressData, db.logs], async () => {
      await this.deleteRemovedTracks(progressTracks, exerciseId)

      for (const track of progressTracks) {
        if (track.id > 0) {
          await this.update(track)
        } else {
          const { id: _tempId, exerciseId: _exerciseId, ...newTrackData } = track
          await this.add({
            ...newTrackData,
            exerciseId, // Override exerciseId by exercise we are saving, not the original one (this is when we copy tracks)
          })
        }
      }
    })

    logger.info(
      `ProgressTrack: Progress tracks updated successfully for exercise (exerciseId: ${exerciseId}, trackCount: ${progressTracks.length})`,
    )
  }

  async deleteFullCascadeByExerciseId(exerciseId: number): Promise<boolean> {
    logger.info(
      `ProgressTrack: Deleting all progress tracks for exercise with cascade (exerciseId: ${exerciseId})`,
    )

    const result = await db.transaction(
      'rw',
      [db.progressTracks, db.progressData, db.logs],
      async () => {
        const tracks = await db.progressTracks.where('exerciseId').equals(exerciseId).toArray()

        logger.debug(
          `ProgressTrack: Found tracks to delete (exerciseId: ${exerciseId}, trackCount: ${tracks.length})`,
        )

        for (const track of tracks) {
          await db.progressData.where('progressTrackId').equals(track.id!).delete()
        }

        await db.progressTracks.where('exerciseId').equals(exerciseId).delete()
        return true
      },
    )

    logger.info(
      `ProgressTrack: All progress tracks deleted successfully for exercise (exerciseId: ${exerciseId})`,
    )
    return result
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

    if (tracksToDelete.length > 0) {
      logger.debug(
        `ProgressTrack: Deleting removed tracks (exerciseId: ${exerciseId}, trackCount: ${tracksToDelete.length})`,
      )
    }

    for (const trackToDelete of tracksToDelete) {
      // First delete all progress data associated with this track
      await db.progressData.where('progressTrackId').equals(trackToDelete.id!).delete()
      // Then delete the progress track itself
      await db.progressTracks.delete(trackToDelete.id!)
    }

    return tracksToKeep
  }

  private async getLatestProgressData(trackId: number): Promise<ProgressData[]> {
    const latestProgressData = await db.progressData
      .where('progressTrackId')
      .equals(trackId)
      .reverse()
      .sortBy('createdAt')
      .then((records) => records[0])
    return latestProgressData ? [latestProgressData] : []
  }
}
