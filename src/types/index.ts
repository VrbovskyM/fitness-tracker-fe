import type { BodyPart } from '@/models/BodyPartModel'
import type { Equipment } from '@/models/EquipmentModel'
import type { Exercise } from '@/models/ExerciseModel'
import type { Muscle } from '@/models/MuscleModel'
/**
 * Shared TypeScript types for the fitness tracker app
 */
export interface PaginationInfo {
  page: number
  pageSize: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}

export interface IExercisePage {
  exercises: Exercise[]
  data: Exercise[]
  pagination: PaginationInfo
}

export interface ExerciseFilters {
  searchQuery?: string
  typeFilter?: TypeFilter
  equipmentFilters?: Equipment[]
  bodyPartFilters?: BodyPart[]
  targetMuscleFilters?: Muscle[]
  secondaryMuscleFilters?: Muscle[]
}

export type TypeFilter = 'all' | 'system' | 'custom' | 'mine' | 'assigned' | 'unassigned'

/**
 * Color mode for exercises — 'theme' uses the active app theme gradient,
 * 'custom' uses the user-selected hex color stored in the color field.
 */
export type ColorMode = 'theme' | 'custom'

/**
 * Available themes for the application
 */
export enum Theme {
  DARK_MIDNIGHT = 'dark-midnight',
  DARK_EMBER = 'dark-ember',
  DARK_FOREST = 'dark-forest',
  DARK_SYNTHWAVE = 'dark-synthwave',
  DARK_OBSIDIAN = 'dark-obsidian',
  DARK_PLUM = 'dark-plum',
  DARK_SAKURA_NIGHT = 'dark-sakura-night',
  DARK_CANDY = 'dark-candy',
  DARK_LAVENDER = 'dark-lavender',
  LIGHT_SOLAR = 'light-solar',
  LIGHT_ARCTIC = 'light-arctic',
  LIGHT_BLOSSOM = 'light-blossom',
  LIGHT_LAVENDER = 'light-lavender',
}

/**
 * Available unit systems for measurements
 */
export enum Units {
  METRIC = 'metric',
  IMPERIAL = 'imperial',
}

/**
 * Interface for customizing success and error messages in composables
 */
export interface AsyncOperationMessages {
  successMessage?: string
  errorMessage?: string
}

/**
 * A What's New announcement entry.
 * content is a raw HTML string imported from the accompanying .html file via ?raw.
 */
export interface Announcement {
  id: string
  version: string
  date: string
  title: string
  content: string
}
