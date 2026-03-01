import type { BodyPart } from '@/models/BodyPartModel'
import type { Equipment } from '@/models/EquipmentModel'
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
 * Available themes for the application
 */
export enum Theme {
  DARK_MIDNIGHT = 'dark-midnight',
  DARK_EMBER = 'dark-ember',
  DARK_FOREST = 'dark-forest',
  DARK_SYNTHWAVE = 'dark-synthwave',
  DARK_OBSIDIAN = 'dark-obsidian',
  LIGHT_SOLAR = 'light-solar',
  LIGHT_ARCTIC = 'light-arctic',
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
