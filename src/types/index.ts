/**
 * Shared TypeScript types for the fitness tracker app
 */

// Workout/Training Plan types
export interface Workout {
  id: number
  name: string
  note: string
  daysCount: number
  exercisesCount: number
}

// Exercise types
export interface Exercise {
  id: number
  name: string
  sets: number
  reps: number
  weight?: number
  duration?: number
  restTime?: number
  notes?: string
}

// Training Day types
export interface TrainingDay {
  id: number
  name: string
  exercises: Exercise[]
  isCompleted: boolean
}

// User/Progress types
export interface UserProgress {
  date: string
  workoutId: number
  exerciseId: number
  sets: number
  reps: number
  weight: number
  notes?: string
}

// UI Component types - re-export from theme files
export type { ColorVariant, ButtonColorVariant, HighlightCardColors } from '@/composables/useTheme'
export type { ButtonVariant, ButtonSize, ThemeColor, AppTheme } from '@/config/theme'
