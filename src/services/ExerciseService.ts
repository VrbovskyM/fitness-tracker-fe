import type { Exercise, IExercise } from '@/models/ExerciseModel.ts'
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel'
import type { ExerciseFilters, IExercisePage } from '@/types'
import { ServiceContainer } from './ServiceContainer'

export class ExerciseService {
  private repository = ServiceContainer.getExerciseRepository()

  async add(data: Omit<IExercise, 'id'>): Promise<number> {
    this.validateInput(data)
    const id = await this.repository.add(data)

    return id
  }

  async get(id: string | number): Promise<Exercise | undefined> {
    if (!id) {
      throw new Error('Invalid exercise ID')
    }
    return await this.repository.get(id)
  }

  async getAll(): Promise<Exercise[]> {
    return await this.repository.getAll()
  }

  async getAllByExerciseDayId(exerciseDayId: number): Promise<Exercise[]> {
    if (!exerciseDayId) {
      throw new Error('Invalid exercise day ID')
    }
    return await this.repository.getAllByExerciseDayId(exerciseDayId)
  }

  async getPaginated(
    filters: ExerciseFilters = {},
    pagination = { page: 1, pageSize: 20 } as { page: number; pageSize: number },
  ): Promise<IExercisePage> {
    if (pagination.page <= 0 || !Number.isInteger(pagination.page)) {
      throw new Error('Page must be a positive integer')
    }
    if (pagination.pageSize <= 0 || !Number.isInteger(pagination.pageSize)) {
      throw new Error('Page size must be a positive integer')
    }
    if (typeof filters !== 'object' || Array.isArray(filters)) {
      throw new Error('Filters must be an object')
    }
    return await this.repository.getPaginated(filters, pagination)
  }

  async refreshPage(
    { exercises, pagination }: IExercisePage,
    filters: ExerciseFilters,
    change: number | ExerciseTemplate,
  ): Promise<IExercisePage> {
    if (typeof change === 'number') {
      const saved = await this.get(change)
      const index = exercises.findIndex((exercise) => exercise.id === change)
      if (saved && this.repository.matchesAssignment(saved, filters)) {
        if (index < 0) exercises.push(saved)
        else exercises[index] = saved
      } else if (index >= 0) {
        exercises.splice(index, 1)
      }
    } else {
      for (const exercise of exercises) {
        if (exercise.exerciseTemplateUid === change.uid) exercise.exerciseTemplate = change
      }
    }
    return this.repository.paginate(exercises, filters, pagination)
  }

  async update(data: Partial<Exercise>): Promise<number> {
    this.validateInput(data)

    return await this.repository.update(data)
  }

  async bulkUpdate(items: Partial<Exercise>[]): Promise<number> {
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

  async delete(id: string | number): Promise<boolean> {
    return await this.repository.delete(id)
  }

  async deleteFullCascadeByExerciseDayId(exerciseDayId: string | number): Promise<boolean> {
    if (!exerciseDayId) {
      throw new Error('Invalid workout exercise ID')
    }
    return await this.repository.deleteFullCascadeByExerciseDayId(Number(exerciseDayId))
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

    if (data.colorMode !== undefined && !['theme', 'custom'].includes(data.colorMode)) {
      throw new Error('colorMode must be "theme" or "custom"')
    }

    if (data.progressTracks !== undefined && !Array.isArray(data.progressTracks)) {
      throw new Error('progressTracks must be an array')
    }

    return true
  }
}
