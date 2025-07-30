import type { TrainingPlan, TrainingPlanInput } from '@/models/TrainingPlanModel'
import type { ITrainingPlanRepository } from '@/repositories/interfaces/ITrainingPlanRepository'
import type { ID } from '@/repositories/interfaces/IBaseRepository'

export class TrainingPlanService {
  constructor(private repository: ITrainingPlanRepository) {}

  async create(data: TrainingPlanInput): Promise<TrainingPlan> {
    this.validateInput(data)

    const trainingPlan = await this.addOrder(data)
    const id = await this.repository.add(trainingPlan)

    return {
      ...trainingPlan,
      id: Number(id),
    }
  }

  async get(id: ID): Promise<TrainingPlan | undefined> {
    return await this.repository.getWithAll(Number(id))
  }

  async getAll(): Promise<TrainingPlan[]> {
    return await this.repository.getAllWithAll()
  }

  async update(id: number, data: Partial<TrainingPlan>): Promise<number> {
    return await this.repository.update(id, data)
  }

  async delete(id: number): Promise<boolean> {
    return await this.repository.delete(id)
  }

  validateInput(data: any): boolean {
    if (!data.name || typeof data.name !== 'string') {
      throw new Error('Invalid name')
    }
    if (data.note && typeof data.note !== 'string') {
      throw new Error('Invalid note')
    }
    return true
  }
  async getNextOrderNumber(): Promise<number> {
    const allPlans = await this.repository.getAll()
    return allPlans.length + 1
  }

  async addOrder(data: TrainingPlanInput): Promise<Omit<TrainingPlan, 'id'>> {
    const order = await this.getNextOrderNumber()

    return {
      name: data.name,
      note: data.note,
      order: order ?? 0,
    }
  }
}
