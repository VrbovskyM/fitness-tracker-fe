/**
 * Database Test Data
 * Hardcoded test data for seeding the database
 */

// Sample users
export const testUsers = [
  {
    id: 1,
    name: 'Test User',
    email: 'test@example.com',
  },
  {
    id: 2,
    name: 'Another User',
    email: 'user2@example.com',
  },
]

// Sample muscle groups
export const testMuscleGroups = [
  {
    id: 1,
    name: 'Chest',
  },
  {
    id: 2,
    name: 'Back',
  },
  {
    id: 3,
    name: 'Legs',
  },
]

// Sample exercises
export const testExercises = [
  {
    id: 1,
    userId: 1,
    name: 'Push ups',
    imageUrl: 'default_img.png',
  },
  {
    id: 2,
    userId: 1,
    name: 'Pull ups',
    imageUrl: 'default_img.png',
  },
  {
    id: 3,
    userId: 1,
    name: 'Squats',
    imageUrl: 'default_img.png',
  },
]

// Sample training plans
export const testTrainingPlans = [
  {
    id: 1,
    userId: 1,
    name: 'Upper Body Workout',
  },
  {
    id: 2,
    userId: 1,
    name: 'Full Body Routine',
  },
]

// Sample exercise days
export const testExerciseDays = [
  {
    id: 1,
    trainingPlanId: 1,
    name: 'Day 1 - Chest',
  },
  {
    id: 2,
    trainingPlanId: 1,
    name: 'Day 2 - Back',
  },
  {
    id: 3,
    trainingPlanId: 2,
    name: 'Full Body Day',
  },
]

// Complete test dataset
export const fullTestData = {
  users: testUsers,
  muscleGroups: testMuscleGroups,
  exercises: testExercises,
  trainingPlans: testTrainingPlans,
  exerciseDays: testExerciseDays,
}
