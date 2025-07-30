import type { ExerciseDay, ExerciseDayInput } from '@/models/ExerciseDayModel'
import type { IExerciseDayRepository } from '@/repositories/interfaces/IExerciseDayRepository'

export class ExerciseDayService {
  constructor(private repository: IExerciseDayRepository) {}

  async create(data: any): Promise<ExerciseDay> {
    this.validateInput(data)

    const exerciseDayInput = await this.buildExerciseDayInput(data)
    const id = await this.repository.add(exerciseDayInput)

    return {
      id: Number(id),
      trainingPlanId: exerciseDayInput.trainingPlanId,
      name: exerciseDayInput.name,
      order: exerciseDayInput.order,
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

  async update(id: number, data: Partial<ExerciseDay>): Promise<number> {
    return await this.repository.update(id, data)
  }

  async delete(id: number): Promise<boolean> {
    return await this.repository.delete(id)
  }

  validateInput(data: any): boolean {
    if (!data.name || typeof data.name !== 'string') {
      throw new Error('Invalid name')
    }
    return true
  }

  async buildExerciseDayInput(data: any): Promise<ExerciseDayInput> {
    const order = await this.getNextOrderNumber()

    const exerciseDayInput: ExerciseDayInput = {
      trainingPlanId: data.trainingPlanId,
      name: data.name,
      order: data.order || order,
    }

    return exerciseDayInput
  }

  async getNextOrderNumber(): Promise<number> {
    const allDays = await this.repository.getAll()
    return allDays.length + 1
  }
}
