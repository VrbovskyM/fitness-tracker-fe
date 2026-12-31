import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel.ts'
import { ServiceContainer } from './ServiceContainer'

export class ExerciseTemplateService {
  private repository = ServiceContainer.getExerciseTemplateRepository()

  async add(exerciseData: Omit<ExerciseTemplate, 'id' | 'uid'>): Promise<ExerciseTemplate> {
    this.validateExerciseData(exerciseData)
    const template = { ...exerciseData, uid: crypto.randomUUID(), isCustom: true }
    const id = await this.repository.add(template)
    return { ...template, id }
  }

  async getById(id: number): Promise<ExerciseTemplate | undefined> {
    if (!this.isValidId(id)) {
      throw new Error('Invalid exerciseTemplate ID')
    }
    return await this.repository.getById(id)
  }

  async getAll(): Promise<ExerciseTemplate[]> {
    return await this.repository.getAll()
  }

  async update(exerciseTemplate: Partial<ExerciseTemplate>): Promise<void> {
    if (exerciseTemplate.name !== undefined) this.validateName(exerciseTemplate.name)
    await this.repository.update(exerciseTemplate)
  }

  async delete(id: number): Promise<void> {
    if (!this.isValidId(id)) {
      throw new Error('Invalid exerciseTemplate ID')
    }
    return await this.repository.delete(id)
  }
  async getPaginated(
    filters = {},
    pagination = { page: 1, pageSize: 20 } as { page: number; pageSize: number },
  ) {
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

  // Validation methods
  private isValidId(id: number): boolean {
    return id > 0 && Number.isInteger(id)
  }

  private validateName(name: string): void {
    if (!name || name.trim().length === 0) {
      throw new Error('ExerciseTemplate name is required')
    }
    if (name.trim().length < 1) {
      throw new Error('ExerciseTemplate name must be at least 1 character long')
    }
    if (name.trim().length > 100) {
      throw new Error('ExerciseTemplate name must be less than 100 characters')
    }
  }

  private validateImageUrl(imageSrc: string): void {
    if (imageSrc && !this.isValidUrl(imageSrc)) {
      throw new Error('Invalid image URL format')
    }
  }

  private isValidUrl(url: string): boolean {
    if (/^\/media\/[\w-]+\.webp$/.test(url)) return true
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

    if (data.imageSrc) {
      this.validateImageUrl(data.imageSrc)
    }
  }
}
