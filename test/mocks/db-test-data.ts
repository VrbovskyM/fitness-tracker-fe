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
    description: 'Classic bodyweight exercise for chest, shoulders, and triceps',
    muscleGroups: [{ id: 1, name: 'Chest' }],
  },
  {
    id: 2,
    userId: 1,
    name: 'Pull ups',
    imageUrl: 'default_img.png',
    description: 'Upper body pulling exercise for back and biceps',
    muscleGroups: [{ id: 2, name: 'Back' }],
  },
  {
    id: 3,
    userId: 1,
    name: 'Squats',
    imageUrl: 'default_img.png',
    description: 'Fundamental lower body exercise for legs and glutes',
    muscleGroups: [{ id: 3, name: 'Legs' }],
  },
]

// Keep the old export for backward compatibility
export const testExerciseTemplates = testExercises

// Sample training plans
export const testTrainingPlans = [
  {
    id: 1,
    userId: 1,
    name: 'Upper Body Workout',
  },
]

// Sample workout exercises
export const testWorkoutExercises = [
  {
    id: 1,
    exerciseId: 1,
    exerciseDayId: 1,
    order: 1,
    note: 'Focus on form',
    color: undefined,
  },
]

// Sample progress tracks (sets)
export const testProgressTracks = [
  {
    id: 1,
    workoutExerciseId: 1,
    name: 'Warm-up Set',
    order: 1,
  },
]

export const testProgressData = [
  {
    id: 1,
    progressTrackId: 1,
    weight: 0, 
    reps: 0,
    note: '',
    createdAt: new Date('2025-01-01'),
    updatedAt: new Date('2025-01-01'),
  },
  {
    id: 2,
    progressTrackId: 1,
    weight: 20,
    reps: 8,
    note: 'Challenging set',
    createdAt: new Date('2025-01-01'),
    updatedAt: new Date('2025-01-01'),
  },
]

// Sample exercise days
export const testExerciseDays = [
  {
    id: 1,
    trainingPlanId: 1,
    name: 'Day 1 - Upper Body',
  },
]

// Complete test dataset
export const fullTestData = {
  users: testUsers,
  muscleGroups: testMuscleGroups,
  exercises: testExercises,
  trainingPlans: testTrainingPlans,
  exerciseDays: testExerciseDays,
  workoutExercises: testWorkoutExercises,
  progressTracks: testProgressTracks,
  progressData: testProgressData,
}
