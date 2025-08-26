import type { TrainingPlan } from '@/models/TrainingPlanModel'
import type { ID } from '@/repositories/interfaces/IBaseRepository'
import { ServiceContainer } from './ServiceContainer'

export class TrainingPlanService {
  private repository = ServiceContainer.getTrainingPlanRepository()

  async create(data: Partial<TrainingPlan>): Promise<TrainingPlan> {
    this.validateInput(data)

    const id = await this.repository.add(data)

    return {
      id: Number(id),
      name: data.name!,
      note: data.note!,
      order: Number(data.order!),
      exerciseDays: [],
    }
  }

  async get(id: ID): Promise<TrainingPlan | undefined> {
    if (!id || isNaN(Number(id))) {
      throw new Error('Invalid ID provided')
    }
    return await this.repository.getCascade(Number(id))
  }

  async getCascade(id: ID): Promise<TrainingPlan | undefined> {
    if (!id || isNaN(Number(id))) {
      throw new Error('Invalid ID provided')
    }
    return await this.repository.getCascade(Number(id))
  }

  async getAll(): Promise<TrainingPlan[]> {
    const plans = await this.repository.getAllWithAll()
    return plans.sort((a, b) => a.order - b.order)
  }

  async getAllWithExerciseDays(): Promise<TrainingPlan[]> {
    const plans = await this.repository.getAllWithExerciseDays()
    return plans.sort((a, b) => a.order - b.order)
  }

  async update(data: Partial<TrainingPlan>): Promise<number> {
    return await this.repository.update(data)
  }
  async updateBulk(items: Partial<TrainingPlan>[]): Promise<number> {
    if (!items || items.length === 0) {
      throw new Error('No items to update')
    }

    for (const item of items) {
      if (!item.id) {
        throw new Error('All items must have an ID for bulk update')
      }
    }

    return await this.repository.bulkUpdate(items)
  }
  async delete(id: number): Promise<boolean> {
    return await this.repository.delete(id)
  }

  async deleteFullCascade(id: number): Promise<boolean> {
    if (!id || isNaN(Number(id))) {
      throw new Error('Invalid ID provided')
    }
    return await this.repository.deleteFullCascade(id)
  }

  async deleteTillExerciseDayCascade(id: number): Promise<boolean> {
    if (!id || isNaN(Number(id))) {
      throw new Error('Invalid ID provided')
    }
    return await this.repository.deleteTillExerciseDayCascade(id)
  }

  validateInput(data: Partial<TrainingPlan>): boolean {
    if (!data.name || typeof data.name !== 'string') {
      throw new Error('Invalid name')
    }
    if (data.note && typeof data.note !== 'string') {
      throw new Error('Invalid note')
    }
    //validate length of name and note
    if (data.name.length > 30) {
      throw new Error('Name must be less than 30 characters')
    }
    if (data.note && data.note.length > 100) {
      throw new Error('Note must be less than 100 characters')
    }
    if (data.order !== undefined && typeof data.order !== 'number') {
      throw new Error('Order must be a number')
    }
    return true
  }
}
