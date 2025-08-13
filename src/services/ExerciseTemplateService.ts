import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel.ts'
import { ServiceContainer } from './ServiceContainer'

export class ExerciseTemplateService {
  private repository = ServiceContainer.getExerciseTemplateRepository()

  async add(exerciseData: Partial<ExerciseTemplate>): Promise<string | number | undefined> {
    this.validateExerciseData(exerciseData)
    return await this.repository.add(exerciseData)
  }

  async get(id: number): Promise<ExerciseTemplate | undefined> {
    if (!this.isValidId(id)) {
      throw new Error('Invalid exerciseTemplate ID')
    }
    return await this.repository.get(id)
  }

  async getAll(): Promise<ExerciseTemplate[]> {
    return await this.repository.getAll()
  }


  async update(exerciseTemplate: Partial<ExerciseTemplate>): Promise<number> {
    if (!exerciseTemplate.id) {
      throw new Error('ExerciseTemplate ID is required for update')
    }
    if (!this.isValidId(exerciseTemplate.id)) {
      throw new Error('Invalid exerciseTemplate ID')
    }
    if (exerciseTemplate.name) {
      this.validateName(exerciseTemplate.name)
    }
    if (exerciseTemplate.description) {
      this.validateDescription(exerciseTemplate.description)
    }
    if (exerciseTemplate.imageUrl) {
      this.validateImageUrl(exerciseTemplate.imageUrl)
    }
    return await this.repository.update(exerciseTemplate)
  }

  async delete(id: number): Promise<boolean> {
    if (!this.isValidId(id)) {
      throw new Error('Invalid exerciseTemplate ID')
    }
    return await this.repository.delete(id)
  }

  // Validation methods
  private isValidId(id: number): boolean {
    return id > 0 && Number.isInteger(id)
  }

  private validateName(name: string): void {
    if (!name || name.trim().length === 0) {
      throw new Error('ExerciseTemplate name is required')
    }
    if (name.trim().length < 2) {
      throw new Error('ExerciseTemplate name must be at least 2 characters long')
    }
    if (name.trim().length > 100) {
      throw new Error('ExerciseTemplate name must be less than 100 characters')
    }
  }

  private validateDescription(description: string): void {
    if (description && description.length > 500) {
      throw new Error('ExerciseTemplate description must be less than 500 characters')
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

  private validateExerciseData(data: Partial<ExerciseTemplate>): void {
    if (!data.name) {
      throw new Error('ExerciseTemplate name is required')
    }
    this.validateName(data.name)

    if (data.description) {
      this.validateDescription(data.description)
    }

    if (data.imageUrl) {
      this.validateImageUrl(data.imageUrl)
    }
  }
}
