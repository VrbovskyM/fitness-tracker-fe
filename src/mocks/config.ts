/**
 * Configuration for mock data
 * Set USE_MOCK_DATA to false to disable all mock data across the app
 */
export const USE_MOCK_DATA = true // Change this to false to disable mocks

export const mockConfig = {
  enabled: USE_MOCK_DATA,

  // You can add more granular controls if needed
  users: USE_MOCK_DATA,
  exercises: USE_MOCK_DATA,
  trainingPlans: USE_MOCK_DATA,
  exerciseDays: USE_MOCK_DATA,
  muscleGroups: USE_MOCK_DATA,
} as const
