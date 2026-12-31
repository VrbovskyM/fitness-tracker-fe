import { db } from '@/db/dexie.ts'
import type { ExerciseTemplate } from './ExerciseTemplateModel.ts'
import type { ProgressTrack } from './ProgressTrackModel.ts'
import type { TrainingPlan } from './TrainingPlanModel.ts'
import type { User } from './UserModel.ts'
import type { ExerciseDay } from './ExerciseDayModel.ts'
import type { ColorMode } from '@/types'

export interface IExercise {
  id: number
  userId?: number
  exerciseTemplateUid: string
  exerciseDayId?: number
  sharingDataWith?: number[]
  order: number
  note?: string
  colorMode?: ColorMode
  color?: string
  exerciseTemplate?: ExerciseTemplate
  progressTracks?: ProgressTrack[]
  trainingPlan?: TrainingPlan
  exerciseDay?: ExerciseDay
  user?: User
}

export class Exercise implements IExercise {
  id: number
  userId?: number
  declare exerciseTemplateUid: string
  exerciseDayId?: number
  sharingDataWith?: number[]
  order: number
  note?: string
  colorMode?: ColorMode
  color?: string
  exerciseTemplate?: ExerciseTemplate
  progressTracks?: ProgressTrack[]
  trainingPlan?: TrainingPlan
  exerciseDay?: ExerciseDay
  user?: User

  formatDate(date: Date | null): string {
    if (!date) return 'Unknown'

    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays === 1) return 'yesterday'
    if (diffDays < 7) return `${diffDays}d ago`
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`
    return `${Math.floor(diffDays / 30)}mo ago`
  }

  latestUpdate(): string {
    if (!this.progressTracks || this.progressTracks.length === 0) return 'Never'
    let latest: Date | null = null
    for (const track of this.progressTracks) {
      for (const data of track.progressData) {
        if (data.createdAt && (!latest || new Date(data.createdAt) > latest)) {
          latest = new Date(data.createdAt)
        }
      }
    }
    if (!latest) return 'Never'
    return this.formatDate(latest)
  }
}
