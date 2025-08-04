import type { WorkoutExercise } from '@/models/WorkoutExerciseModel'
import type { IWorkoutExerciseRepository } from '@/repositories/interfaces/IWorkoutExerciseRepository'

export class WorkoutExerciseService {
  constructor(private repository: IWorkoutExerciseRepository) {}

  async create(data: Partial<WorkoutExercise>): Promise<WorkoutExercise> {
    this.validateInput(data)
    const id = await this.repository.add(data)

    return {
      id: Number(id),
      exerciseId: data.exerciseId,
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
