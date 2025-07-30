// Dexie repository for ProgressTrack
import type { ProgressTrack, ProgressTrackInput } from '@/models/ProgressTrackModel'
import type { IProgressTrackRepository } from '@/repositories/interfaces/IProgressTrackRepository'
import { db } from '@/db/dexie'

export class DexieProgressTrackRepository implements IProgressTrackRepository {
  async add(item: ProgressTrackInput): Promise<string | number | undefined> {
    const dbItem = {
      ...item,
      note: item.note || '', // Ensure note is not undefined
    }
    return await db.progressTracks.add(dbItem as any)
  }

  async get(id: string | number): Promise<ProgressTrack | undefined> {
    const numericId = typeof id === 'string' ? parseInt(id) : id
    return await db.progressTracks.get(numericId)
  }

  async getAll(): Promise<ProgressTrack[]> {
    return await db.progressTracks.toArray()
  }

  async update(id: string | number, item: Partial<ProgressTrack>): Promise<number> {
    const numericId = typeof id === 'string' ? parseInt(id) : id
    return await db.progressTracks.update(numericId, item)
  }

  async delete(id: string | number): Promise<boolean> {
    const numericId = typeof id === 'string' ? parseInt(id) : id
    const exists = await db.progressTracks.get(numericId)
    if (!exists) return false

    await db.progressTracks.delete(numericId)
    return true
  }
  // Implement methods using Dexie here
}
