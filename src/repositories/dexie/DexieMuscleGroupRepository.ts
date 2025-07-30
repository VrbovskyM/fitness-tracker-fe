// Dexie repository for MuscleGroup
import type { MuscleGroup, MuscleGroupInput } from '@/models/MuscleGroupModel'
import type { IMuscleGroupRepository } from '@/repositories/interfaces/IMuscleGroupRepository'
import { db } from '@/db/dexie'

export class DexieMuscleGroupRepository implements IMuscleGroupRepository {
  async add(item: MuscleGroupInput): Promise<string | number | undefined> {
    return await db.muscleGroups.add(item)
  }

  async get(id: string | number): Promise<MuscleGroup | undefined> {
    const numericId = typeof id === 'string' ? parseInt(id) : id
    return await db.muscleGroups.get(numericId)
  }

  async getAll(): Promise<MuscleGroup[]> {
    return await db.muscleGroups.toArray()
  }

  async update(id: string | number, item: Partial<MuscleGroup>): Promise<number> {
    const numericId = typeof id === 'string' ? parseInt(id) : id
    return await db.muscleGroups.update(numericId, item)
  }

  async delete(id: string | number): Promise<boolean> {
    const numericId = typeof id === 'string' ? parseInt(id) : id
    const exists = await db.muscleGroups.get(numericId)
    if (!exists) return false

    await db.muscleGroups.delete(numericId)
    return true
  }
  // Implement methods using Dexie here
}
