/**
 * Main entry point for all mock functionality
 * Controls whether mocks are enabled or disabled globally
 */
import { mockConfig } from './config'

/**
 * Check if mocks are enabled
 */
export const isMockEnabled = () => mockConfig.enabled

/**
 * Conditionally return mock data or execute real function
 */
export const withMockFallback = <T>(
  mockValue: T,
  realFunction: () => T | Promise<T>,
): T | Promise<T> => {
  return mockConfig.enabled ? mockValue : realFunction()
}

export {
  // Main mock data object
  mockData,

  // Individual generator functions
  generateUser,
  generateExercise,
  generateProgressTrack,
  generateWorkoutExercise,
  generateExerciseDay,
  generateTrainingPlan,

  // Bulk generator functions
  generateUsers,
  generateExercises,
  generateWorkoutExercises,
  generateExerciseDays,
  generateTrainingPlans,

  // Static data
  muscleGroups,
} from './faker'

// Re-export config
export { mockConfig } from './config'

// Import and re-export as default
import mockData from './faker'
export default mockData
