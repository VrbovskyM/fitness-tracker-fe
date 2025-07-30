import type { ProgressTrack, ProgressTrackInput } from '@/models/ProgressTrackModel'
import type { IBaseRepository } from './IBaseRepository'

export interface IProgressTrackRepository
  extends IBaseRepository<ProgressTrack, ProgressTrackInput> {}
