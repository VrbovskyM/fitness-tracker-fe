import type { MuscleGroup } from '@/models/MuscleGroupModel'
import { ServiceContainer } from './ServiceContainer'

export class MuscleGroupService {
  private repository = ServiceContainer.getMuscleGroupRepository()

  async get(id: number): Promise<MuscleGroup | undefined> {
    if (!this.isValidId(id)) {
      throw new Error('Invalid muscle group ID')
    }
    return await this.repository.get(id)
  }

  async getAll(): Promise<MuscleGroup[]> {
    return await this.repository.getAll()
  }

  async create(muscleGroupData: Omit<MuscleGroup, 'id'>): Promise<string | number | undefined> {
    this.validateMuscleGroupData(muscleGroupData)
    return await this.repository.add(muscleGroupData)
  }

  async update(muscleGroup: Partial<MuscleGroup>): Promise<number> {
    if (!muscleGroup.id) {
      throw new Error('Muscle group ID is required for update')
    }
    if (!this.isValidId(muscleGroup.id)) {
      throw new Error('Invalid muscle group ID')
    }
    if (muscleGroup.name) {
      this.validateName(muscleGroup.name)
    }
    return await this.repository.update(muscleGroup)
  }

  async delete(id: number): Promise<boolean> {
    if (!this.isValidId(id)) {
      throw new Error('Invalid muscle group ID')
    }
    return await this.repository.delete(id)
  }

  // Validation methods
  private isValidId(id: number): boolean {
    return id > 0 && Number.isInteger(id)
  }

  private validateName(name: string): void {
    if (!name || name.trim().length === 0) {
      throw new Error('Muscle group name is required')
    }
    if (name.trim().length < 2) {
      throw new Error('Muscle group name must be at least 2 characters long')
    }
    if (name.trim().length > 50) {
      throw new Error('Muscle group name must be less than 50 characters')
    }
  }

  private validateMuscleGroupData(data: Omit<MuscleGroup, 'id'>): void {
    this.validateName(data.name)
  }
}
