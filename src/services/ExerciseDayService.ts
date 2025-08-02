import type { ExerciseDay } from '@/models/ExerciseDayModel'
import type { IExerciseDayRepository } from '@/repositories/interfaces/IExerciseDayRepository'

export class ExerciseDayService {
  constructor(private repository: IExerciseDayRepository) {}

  async create(data: Partial<ExerciseDay>): Promise<ExerciseDay> {
    this.validateInput(data)

    const id = await this.repository.add(data)

    return {
      id: Number(id),
      trainingPlanId: data.trainingPlanId!,
      name: data.name!,
      order: data.order!,
      exercises: [],
    }
  }

  async get(id: number): Promise<ExerciseDay | undefined> {
    return await this.repository.get(id)
  }

  async getAll(): Promise<ExerciseDay[]> {
    return await this.repository.getAll()
  }

  async getAllByTrainingPlanId(trainingPlanId: number): Promise<ExerciseDay[]> {
    return await this.repository.getAllByTrainingPlanId(trainingPlanId)
  }

  async getAllByTrainingPlanIdWithExercises(trainingPlanId: number): Promise<ExerciseDay[]> {
    return await this.repository.getAllByTrainingPlanIdWithExercises(trainingPlanId)
  }

  async update(data: Partial<ExerciseDay>): Promise<number | number[]> {
    if (!data.id) {
      throw new Error('Invalid exercise day ID')
    }
    this.validateInput(data)
    return await this.repository.update(data)
  }
  
  async bulkUpdate(items: Partial<ExerciseDay>[]): Promise<number> {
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
    if (!id) {
      throw new Error('Invalid exercise day ID')
    }
    return await this.repository.delete(id)
  }

  validateInput(data: Partial<ExerciseDay>): boolean {
    if (!data.name || typeof data.name !== 'string') {
      throw new Error('Invalid name')
    }
    return true
  }
}
