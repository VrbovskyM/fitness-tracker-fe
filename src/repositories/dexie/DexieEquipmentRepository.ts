import { db } from "@/db/dexie"
import type { Equipment } from "@/models/EquipmentModel";

export class DexieEquipmentRepository {
  async getAll(): Promise<Equipment[]> {
    return db.equipments.toArray()
  }

  async getById(id: number): Promise<Equipment | undefined> {
    return db.equipments.get(id)
  }
}
