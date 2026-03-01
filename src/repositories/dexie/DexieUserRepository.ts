// Dexie repository for User
import type { User } from '@/models/UserModel'
import { db } from '@/db/dexie'

export class DexieUserRepository {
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
      if (!item.id) {
        throw new Error('User ID is required for update')
      }
      await db.users.update(item.id, item)
      console.log(`User with ID ${item.id} updated`)
      return 1
    })
  }

  async getFirst(): Promise<User | undefined> {
    return await db.users.toCollection().first()
  }

  async bulkUpdate(_items: Partial<User>[]): Promise<number> {
    return await db.transaction('rw', db.users, async () => {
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
