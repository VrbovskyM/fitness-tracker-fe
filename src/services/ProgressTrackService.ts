import type { ProgressData, ProgressTrack } from '@/models/ProgressTrackModel'
import { ServiceContainer } from './ServiceContainer'

export class ProgressTrackService {
  private repository = ServiceContainer.getProgressTrackRepository()

  async addData(progressData: ProgressData): Promise<string | number | undefined> {
    this.validate(progressData)
    return await this.repository.addData(progressData)
  }

  async getByExerciseIdWithAllData(exerciseId: number): Promise<ProgressTrack[]> {
    if (exerciseId <= 0) throw new Error('Invalid Exercise ID')
    return await this.repository.getByExerciseIdWithAllData(exerciseId)
  }

  async getWithAllData(id: number): Promise<ProgressTrack | undefined> {
    if (id <= 0) throw new Error('Invalid ID')
    return await this.repository.getWithAllData(id)
  }

  async updateProgressData(progressData: ProgressData): Promise<void> {
    // validate data id, weight, reps, note
    if (!progressData.id || progressData.id <= 0) {
      throw new Error('Invalid Progress Data ID')
    }
    if (
      progressData.weight === undefined &&
      progressData.reps === undefined &&
      !progressData.note
    ) {
      throw new Error('At least one of weight, reps, or note must be provided')
    }
    await this.repository.updateProgressData(progressData)
  }

  async deleteProgressData(id: number): Promise<void> {
    if (id <= 0) throw new Error('Invalid ID')
    await this.repository.deleteProgressData(id)
  }

  private validate(progressData: ProgressData): void {
    if (!progressData.progressTrackId) {
      throw new Error('ProgressTrackId is required')
    }
    if (
      progressData.weight === undefined &&
      progressData.reps === undefined &&
      !progressData.note
    ) {
      throw new Error('At least one of weight, reps, or note must be provided')
    }
  }
}
