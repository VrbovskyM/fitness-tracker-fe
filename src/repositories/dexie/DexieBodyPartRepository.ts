import type { BodyPart } from "@/models/BodyPartModel";
import { db } from "@/db/dexie"

export class DexieBodyPartRepository {
  async getAll(): Promise<BodyPart[]> {
    return db.bodyParts.toArray()
  }

  async getById(id: number): Promise<BodyPart | undefined> {
    return db.bodyParts.get(id)
  }
}
