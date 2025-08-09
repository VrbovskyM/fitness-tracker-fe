import type { WorkoutExercise } from '@/models/WorkoutExerciseModel'
import type { IWorkoutExerciseRepository } from '@/repositories/interfaces/IWorkoutExerciseRepository'
import { ServiceContainer } from './ServiceContainer'

export class WorkoutExerciseService {
  private repository = ServiceContainer.getWorkoutExerciseRepository()

  async create(data: Partial<WorkoutExercise>): Promise<WorkoutExercise> {
    this.validateInput(data)
    const id = await this.repository.add(data)

    return {
      id: Number(id),
      exerciseId: data.exerciseId,
      exercise: data.exercise,
      exerciseDayId: data.exerciseDayId,
      order: Number(data.order!),
      color: data.color,
      note: data.note,
      progressTracks: data.progressTracks,
      userId: data.userId,
    }
  }

  async update(data: Partial<WorkoutExercise>): Promise<number> {
    this.validateInput(data)

    return await this.repository.update(data)
  }

  async bulkUpdate(items: Partial<WorkoutExercise>[]): Promise<number> {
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

  async deleteFullCascade(id: string | number): Promise<boolean> {
    if (!id) {
      throw new Error('Invalid workout exercise ID')
    }
    return await this.repository.deleteFullCascade(id)
  }

  async getCountByExerciseDayId(exerciseDayId: number): Promise<number> {
    if (!exerciseDayId || exerciseDayId < 0) {
      throw new Error('exerciseDayId must be a positive number')
    }

    return await this.repository.getCountByExerciseDayId(exerciseDayId)
  }

  validateInput(data: any): boolean {
    if (!data) {
      throw new Error('Input data is required')
    }

    if (!data.exerciseDayId || data.exerciseDayId < 0) {
      throw new Error('exerciseDayId must be a positive number')
    }

    if (!data.order || data.order < 0) {
      throw new Error('order must be a positive number')
    }

    if (data.userId !== undefined && data.userId < 0) {
      throw new Error('userId must be a non-negative number')
    }

    if (data.exerciseId !== undefined && data.exerciseId < 0) {
      throw new Error('exerciseId must be a non-negative number')
    }

    if (data.note !== undefined && typeof data.note !== 'string') {
      throw new Error('note must be a string')
    }

    if (data.color !== undefined && typeof data.color !== 'string') {
      throw new Error('color must be a string')
    }

    if (data.progressTracks !== undefined && !Array.isArray(data.progressTracks)) {
      throw new Error('progressTracks must be an array')
    }

    return true
  }
}
