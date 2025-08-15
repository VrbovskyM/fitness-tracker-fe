import type { ProgressTrack, ProgressData } from '@/models/ProgressTrackModel'
import type { IBaseRepository } from './IBaseRepository'

export interface IProgressTrackRepository extends IBaseRepository<ProgressTrack> {
    addData(progressData: Partial<ProgressData>): Promise<void>
    deleteFullCascadeByExerciseId(exerciseId: number): Promise<boolean>
}
