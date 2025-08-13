// Dexie repository for User
import type { User } from '@/models/UserModel'
import type { IUserRepository } from '@/repositories/interfaces/IUserRepository'
import { db } from '@/db/dexie'

export class DexieUserRepository implements IUserRepository {
  async add(item: User): Promise<string | number | undefined> {
    return await db.transaction('rw', db.users, async () => {
      return await db.users.add(item)
    })
  }

  async get(id: string | number): Promise<User | undefined> {
    const numericId = typeof id === 'string' ? parseInt(id) : id
    return await db.users.get(numericId)
  }

  async getAll(): Promise<User[]> {
    return await db.users.toArray()
  }

  async update(item: Partial<User>): Promise<number> {
    return await db.transaction('rw', db.users, async () => {
      // Implement your update logic here
      // For now, just return 1 for compatibility
      return 1
    })
  }

  async bulkUpdate(items: Partial<User>[]): Promise<number> {
    return await db.transaction('rw', db.users, async () => {
      // Implement your bulk update logic here
      // For now, just return 1 for compatibility
      return 1
    })
  }

  async delete(id: string | number): Promise<boolean> {
    return await db.transaction('rw', db.users, async () => {
      const numericId = typeof id === 'string' ? parseInt(id) : id
      const exists = await db.users.get(numericId)
      if (!exists) return false

      await db.users.delete(numericId)
      return true
    })
  }
}
