export interface IProgressTrack {
  id: number
  exerciseId?: number
  name: string
  order: number
  progressData?: ProgressData[]
}

export interface IProgressData {
  id: number
  progressTrackId: number
  weight: number
  reps: number
  note?: string
  createdAt: Date
  updatedAt: Date
}

export class ProgressTrack {
  id: number
  exerciseId?: number
  name: string
  order: number
  progressData?: ProgressData[]
}

export class ProgressData {
  id: number
  progressTrackId: number
  weight: number
  reps: number
  note?: string
  createdAt: Date
  updatedAt: Date

  formatDate(date: Date): string {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }
}
