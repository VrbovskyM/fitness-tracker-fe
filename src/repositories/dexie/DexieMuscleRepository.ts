// Dexie repository for MuscleGroup
import type { Muscle } from '@/models/MuscleModel.ts'
import type { IMuscleGroupRepository } from '@/repositories/interfaces/IMuscleGroupRepository'
import { db } from '@/db/dexie'

export class DexieMuscleGroupRepository implements IMuscleGroupRepository {
  async add(item: Partial<Muscle>): Promise<string | number | undefined> {
    return await db.transaction('rw', db.muscleGroups, async () => {
      const newItem = {
        name: item.name!,
      }
      return await db.muscleGroups.add(newItem)
    })
  }

  async get(id: string | number): Promise<Muscle | undefined> {
    const numericId = typeof id === 'string' ? parseInt(id) : id
    return await db.muscleGroups.get(numericId)
  }

  async getAll(): Promise<Muscle[]> {
    return await db.muscleGroups.toArray()
  }

  async update(item: Partial<Muscle>): Promise<number> {
    return await db.transaction('rw', db.muscleGroups, async () => {
      const numericId = typeof item.id === 'string' ? parseInt(item.id) : item.id!
      return await db.muscleGroups.update(numericId, item)
    })
  }

  async bulkUpdate(items: Partial<Muscle>[]): Promise<number> {
    return await db.transaction('rw', db.muscleGroups, async () => {
      let updatedCount = 0
      for (const item of items) {
        if (item.id) {
          const numericId = typeof item.id === 'string' ? parseInt(item.id) : item.id
          const result = await db.muscleGroups.update(numericId, item)
          if (result > 0) updatedCount++
        }
      }
      return updatedCount
    })
  }

  async delete(id: string | number): Promise<boolean> {
    return await db.transaction('rw', db.muscleGroups, async () => {
      const numericId = typeof id === 'string' ? parseInt(id) : id
      const exists = await db.muscleGroups.get(numericId)
      if (!exists) return false

      await db.muscleGroups.delete(numericId)
      return true
    })
  }
  // Implement methods using Dexie here
}
