// Dexie repository for ProgressTrack
import type { ProgressData, ProgressTrack } from '@/models/ProgressTrackModel'
import { db } from '@/db/dexie'

export class DexieProgressTrackRepository {
  async add(item: Partial<ProgressTrack>): Promise<string | number | undefined> {
    return db.transaction('rw', db.progressTracks, db.progressData, async () => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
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
  }

  async addData(progressData: Partial<ProgressData>): Promise<void> {
    await db.transaction('rw', db.progressData, async () => {
      // Add the progress data to the progressData table
      await db.progressData.add({
        progressTrackId: progressData.progressTrackId!,
        weight: progressData.weight!,
        reps: progressData.reps!,
        note: progressData.note,
        createdAt: progressData.createdAt || new Date(),
        updatedAt: progressData.updatedAt || new Date(),
      })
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
      .sortBy('createdAt')
    return progressTrack
  }

  async getByExerciseIdWithAllData(exerciseId: number): Promise<ProgressTrack[]> {
    const progressTracks = await db.progressTracks.where('exerciseId').equals(exerciseId).toArray()
    for (const track of progressTracks) {
      track.progressData = await db.progressData.where('progressTrackId').equals(track.id).sortBy('createdAt')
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

  async update( progressTrack: Partial<ProgressTrack>): Promise<void> {
    await db.transaction('rw', db.progressTracks, db.progressData, async () => {
      const { progressData, ...rest } = progressTrack
      await db.progressTracks.update(rest.id!, rest)
      if(progressData && progressData.length > 0) {
        const {updatedAt, ...rest} = progressData[0]
        await db.progressData.update(progressData[0].id, {
          ...rest,
          updatedAt: updatedAt || new Date()
        })
      }
    })
  }

  async updateProgressData(progressData: Partial<ProgressData>): Promise<void> {
    await db.transaction('rw', db.progressData, async () => {
      await db.progressData.update(progressData.id!, progressData)
    })
  }

  async deleteProgressData(id: number): Promise<void> {
    if (id <= 0) throw new Error('Invalid ID')
    await db.transaction('rw', db.progressData, async () => {
      await db.progressData.delete(id)
    })
  }

  async updateProgressTracksForExercise(
    exerciseId: number,
    progressTracks: ProgressTrack[],
  ): Promise<void> {
    await db.transaction('rw', db.progressTracks, db.progressData, async () => {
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
  }

  async deleteFullCascadeByExerciseId(exerciseId: number): Promise<boolean> {
    return await db.transaction('rw', db.progressTracks, db.progressData, async () => {
      const tracks = await db.progressTracks.where('exerciseId').equals(exerciseId).toArray()
      for (const track of tracks) {
        await db.progressData.where('progressTrackId').equals(track.id!).delete()
      }
      await db.progressTracks.where('exerciseId').equals(exerciseId).delete()
      return true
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
