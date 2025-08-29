import { ServiceContainer } from './ServiceContainer'

export class BodyPartService {
  private repository = ServiceContainer.getBodyPartRepository()

  async getAll() {
    try {
      return await this.repository.getAll()
    } catch (error) {
      console.error('Failed to fetch body parts:', error)
      return []
    }
  }

  async getById(id: number) {
    if (typeof id !== 'number' || isNaN(id)) return null
    try {
      return (await this.repository.getById(id)) ?? null
    } catch (error) {
      console.error('Failed to fetch body part by id:', error)
      return null
    }
  }
}
