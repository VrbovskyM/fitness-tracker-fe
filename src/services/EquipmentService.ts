import { ServiceContainer } from './ServiceContainer'

export class EquipmentService {
  private repository = ServiceContainer.getEquipmentRepository()

  async getAll() {
    try {
      return await this.repository.getAll()
    } catch (error) {
      console.error('Failed to fetch equipments:', error)
      return []
    }
  }

  async getById(id: number) {
    if (typeof id !== 'number' || isNaN(id)) return null
    try {
      return (await this.repository.getById(id)) ?? null
    } catch (error) {
      console.error('Failed to fetch equipment by id:', error)
      return null
    }
  }
}
