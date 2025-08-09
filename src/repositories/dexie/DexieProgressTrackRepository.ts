// Dexie repository for ProgressTrack
import type { ProgressData, ProgressTrack } from '@/models/ProgressTrackModel'
import type { IProgressTrackRepository } from '@/repositories/interfaces/IProgressTrackRepository'
import { db } from '@/db/dexie'

export class DexieProgressTrackRepository implements IProgressTrackRepository {
  async add(item: Partial<ProgressTrack>): Promise<string | number | undefined> {
    return 
  }

  async addData(progressData: Partial<ProgressData>): Promise<void> {
    // Add the progress data to the progressData table
    await db.progressData.add({
      progressTrackId: progressData.progressTrackId!,
      weight: progressData.weight!,
      reps: progressData.reps!,
      note: progressData.note,
      createdAt: progressData.createdAt || new Date(),
      updatedAt: progressData.updatedAt || new Date(),
    })
  }

  async get(id: string | number): Promise<ProgressTrack | undefined> {
    return 
  }

  async getAll(): Promise<ProgressTrack[]> {
    return []
  }

  async update(item: Partial<ProgressTrack>): Promise<number> {
    return 1
  }

  async bulkUpdate(items: Partial<ProgressTrack>[]): Promise<number> {
    return 1;
  }

  async delete(id: string | number): Promise<boolean> {
    return true
  }
}
