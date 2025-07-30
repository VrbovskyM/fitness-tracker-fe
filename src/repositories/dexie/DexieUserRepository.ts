// Dexie repository for User
import type { User, UserInput } from '@/models/UserModel'
import type { IUserRepository } from '@/repositories/interfaces/IUserRepository'
import { db } from '@/db/dexie'

export class DexieUserRepository implements IUserRepository {
  async add(item: UserInput): Promise<string | number | undefined> {
    return await db.users.add(item)
  }

  async get(id: string | number): Promise<User | undefined> {
    const numericId = typeof id === 'string' ? parseInt(id) : id
    return await db.users.get(numericId)
  }

  async getAll(): Promise<User[]> {
    return await db.users.toArray()
  }

  async update(id: string | number, item: Partial<User>): Promise<number> {
    const numericId = typeof id === 'string' ? parseInt(id) : id
    return await db.users.update(numericId, item)
  }

  async delete(id: string | number): Promise<boolean> {
    const numericId = typeof id === 'string' ? parseInt(id) : id
    const exists = await db.users.get(numericId)
    if (!exists) return false

    await db.users.delete(numericId)
    return true
  }
  // Implement methods using Dexie here
}
