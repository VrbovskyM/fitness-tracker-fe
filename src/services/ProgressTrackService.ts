import type { ProgressData, ProgressTrack } from '@/models/ProgressTrackModel'
import { ServiceContainer } from './ServiceContainer'

export class ProgressTrackService {
  private repository = ServiceContainer.getProgressTrackRepository()

  async addData(progressData: ProgressData): Promise<void> {
    this.validate(progressData)
    await this.repository.addData(progressData)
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
