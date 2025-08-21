import { db } from '@/db/dexie.ts'
import type { ExerciseTemplate } from './ExerciseTemplateModel.ts'
import type { ProgressTrack } from './ProgressTrackModel.ts'
import type { TrainingPlan } from './TrainingPlanModel.ts'
import type { User } from './UserModel.ts'
import type { ExerciseDay } from './ExerciseDayModel.ts'

export interface IExercise {
  id: number
  userId?: number
  exerciseTemplateId: number
  exerciseDayId?: number
  order: number
  note?: string
  color?: string
  exerciseTemplate?: ExerciseTemplate
  progressTracks?: ProgressTrack[]
  user?: User
}

export class Exercise {
  id: number
  userId?: number
  exerciseTemplateId: number
  exerciseDayId?: number
  order: number
  note?: string
  color?: string
  exerciseTemplate?: ExerciseTemplate
  progressTracks?: ProgressTrack[]
  user?: User

  async trainingPlan(): Promise<TrainingPlan | undefined> {
    if (this.exerciseDayId === undefined) {
      return undefined
    }
    const trainingPlan = await db.trainingPlans.get(this.exerciseDayId)
    // You may want to handle the case where trainingPlan is undefined
    return trainingPlan as TrainingPlan | undefined
  }

  async exerciseDay(): Promise<ExerciseDay | undefined> {
    if (this.exerciseDayId === undefined) {
      return undefined
    }
    const exerciseDay = await db.exerciseDays.get(this.exerciseDayId)
    // You may want to handle the case where exerciseDay is undefined
    return exerciseDay as ExerciseDay | undefined
  }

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
