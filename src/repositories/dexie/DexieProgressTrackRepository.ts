// Dexie repository for ProgressTrack
import type { ProgressData, ProgressTrack } from '@/models/ProgressTrackModel'
import type { IProgressTrackRepository } from '@/repositories/interfaces/IProgressTrackRepository'
import { db } from '@/db/dexie'

export class DexieProgressTrackRepository implements IProgressTrackRepository {
  async add(item: Partial<ProgressTrack>): Promise<string | number | undefined> {
    return await db.transaction('rw', db.progressTracks, db.progressData, async () => {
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
      const id = await db.progressData.add({
        progressTrackId: progressData.progressTrackId!,
        weight: progressData.weight!,
        reps: progressData.reps!,
        note: progressData.note,
        createdAt: progressData.createdAt || new Date(),
        updatedAt: progressData.updatedAt || new Date(),
      })
      const newData = await db.progressData.get(id);
      const tmp = 5;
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

  async getAllByExerciseId(exerciseId: number): Promise<ProgressTrack[]> {
    const progressTracks = await db.progressTracks.where('exerciseId').equals(exerciseId).toArray()
    for (const track of progressTracks) {
      track.progressData = await this.getLatestProgressData(track.id!)
    }

    progressTracks.sort((a, b) => a.order - b.order)
    return progressTracks
  }

  async update(item: Partial<ProgressTrack>): Promise<number> {
    return await db.transaction('rw', db.progressTracks, async () => {
      // Implement your update logic here
      // For now, just return 1 for compatibility
      return 1
    })
  }

  async bulkUpdate(items: Partial<ProgressTrack>[]): Promise<number> {
    return await db.transaction('rw', db.progressTracks, async () => {
      // Implement your bulk update logic here
      // For now, just return 1 for compatibility
      return 1
    })
  }

  async delete(id: string | number): Promise<boolean> {
    return await db.transaction('rw', db.progressTracks, async () => {
      // Implement your delete logic here
      // For now, just return true for compatibility
      return true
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
