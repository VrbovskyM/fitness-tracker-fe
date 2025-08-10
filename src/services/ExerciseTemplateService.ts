import type { Exercise } from '@/models/ExerciseTemplateModel.ts'
import { ServiceContainer } from './ServiceContainer'

export class ExerciseTemplateService {
  private repository = ServiceContainer.getExerciseRepository()

  async get(id: number): Promise<Exercise | undefined> {
    if (!this.isValidId(id)) {
      throw new Error('Invalid exercise ID')
    }
    return await this.repository.get(id)
  }

  async getAll(): Promise<Exercise[]> {
    return await this.repository.getAll()
  }

  async create(exerciseData: Omit<Exercise, 'id'>): Promise<string | number | undefined> {
    this.validateExerciseData(exerciseData)
    return await this.repository.add(exerciseData)
  }

  async update(exercise: Partial<Exercise>): Promise<number> {
    if (!exercise.id) {
      throw new Error('Exercise ID is required for update')
    }
    if (!this.isValidId(exercise.id)) {
      throw new Error('Invalid exercise ID')
    }
    if (exercise.name) {
      this.validateName(exercise.name)
    }
    if (exercise.description) {
      this.validateDescription(exercise.description)
    }
    if (exercise.imageUrl) {
      this.validateImageUrl(exercise.imageUrl)
    }
    return await this.repository.update(exercise)
  }

  async delete(id: number): Promise<boolean> {
    if (!this.isValidId(id)) {
      throw new Error('Invalid exercise ID')
    }
    return await this.repository.delete(id)
  }

  // Validation methods
  private isValidId(id: number): boolean {
    return id > 0 && Number.isInteger(id)
  }

  private validateName(name: string): void {
    if (!name || name.trim().length === 0) {
      throw new Error('Exercise name is required')
    }
    if (name.trim().length < 2) {
      throw new Error('Exercise name must be at least 2 characters long')
    }
    if (name.trim().length > 100) {
      throw new Error('Exercise name must be less than 100 characters')
    }
  }

  private validateDescription(description: string): void {
    if (description && description.length > 500) {
      throw new Error('Exercise description must be less than 500 characters')
    }
  }

  private validateImageUrl(imageUrl: string): void {
    if (imageUrl && !this.isValidUrl(imageUrl)) {
      throw new Error('Invalid image URL format')
    }
  }

  private isValidUrl(url: string): boolean {
    try {
      new URL(url)
      return true
    } catch {
      return false
    }
  }

  private validateExerciseData(data: Omit<Exercise, 'id'>): void {
    this.validateName(data.name)

    if (data.description) {
      this.validateDescription(data.description)
    }

    if (data.imageUrl) {
      this.validateImageUrl(data.imageUrl)
    }
  }
}
