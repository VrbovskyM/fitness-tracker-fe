/**
 * Enhanced mock data generator using faker.js
 * Based on types from @/types/index.ts
 */
import { faker } from '@faker-js/faker'
import { mockConfig } from './config'
import type { User } from '@/models/UserModel'
import type { TrainingPlan } from '@/models/TrainingPlanModel'
import type { ExerciseDay } from '@/models/ExerciseDayModel'
import type { Exercise } from '@/models/ExerciseModel'
import type { WorkoutExercise } from '@/models/WorkoutExerciseModel'
import type { ProgressTrack } from '@/models/ProgressTrackModel'
import type { MuscleGroup } from '@/models/MuscleGroupModel'

// List of actual working Unsplash photo IDs for fitness/exercise images
const validUnsplashPhotoIds = [
  '1571019613454-1cb2f99b2d8b', // gym equipment
  '1534438327276-14e5300c3a48', // workout
  '1571019613894-5e5a68f6f45d', // weights
  '1574680096145-d05b474e2155', // fitness
  '1583454110551-21f2fa2afe61', // exercise
  '1549060279-7e168fcee0c2', // gym
  '1571019374336-1b10fa35e2e4', // training
  '1606889464198-629268e7b7e7', // kettlebell
  '1517963879433-559d1fe5caca', // dumbbells
  '1581009146014-6e7f09bfc76e', // barbell
]

// Seed faker for consistent results during development
faker.seed(12345)

// Predefined muscle groups (these are relatively static)
export const muscleGroups: MuscleGroup[] = [
  { id: 1, name: 'Chest' },
  { id: 2, name: 'Back' },
  { id: 3, name: 'Shoulders' },
  { id: 4, name: 'Arms' },
  { id: 5, name: 'Legs' },
  { id: 6, name: 'Core' },
  { id: 7, name: 'Glutes' },
  { id: 8, name: 'Cardio' },
  { id: 9, name: 'Quadriceps' },
  { id: 10, name: 'Hamstrings' },
  { id: 11, name: 'Calves' },
  { id: 12, name: 'Biceps' },
  { id: 13, name: 'Triceps' },
  { id: 14, name: 'Forearms' },
]

// Predefined exercise names by muscle group for more realistic data
const exercisesByMuscleGroup: Record<string, string[]> = {
  Chest: ['Push-ups', 'Bench Press', 'Incline Dumbbell Press', 'Chest Flyes', 'Dips'],
  Back: ['Pull-ups', 'Deadlifts', 'Bent-over Rows', 'Lat Pulldowns', 'T-Bar Rows'],
  Shoulders: [
    'Overhead Press',
    'Lateral Raises',
    'Front Raises',
    'Rear Delt Flyes',
    'Arnold Press',
  ],
  Arms: [
    'Bicep Curls',
    'Tricep Extensions',
    'Hammer Curls',
    'Close-grip Bench Press',
    'Preacher Curls',
  ],
  Legs: ['Squats', 'Lunges', 'Leg Press', 'Leg Curls', 'Calf Raises'],
  Core: ['Plank', 'Crunches', 'Russian Twists', 'Dead Bug', 'Mountain Climbers'],
  Glutes: ['Hip Thrusts', 'Glute Bridges', 'Bulgarian Split Squats', 'Clamshells', 'Fire Hydrants'],
  Cardio: ['Running', 'Cycling', 'Burpees', 'Jump Rope', 'High Knees'],
}

// Generator functions
export const generateUser = (id?: number, overrides: Partial<User> = {}): User => ({
  id: id ?? faker.number.int({ min: 1, max: 10000 }),
  name: faker.person.fullName(),
  email: faker.internet.email(),
  imageUrl: faker.image.avatar(),
  createdAt: faker.date.past({ years: 2 }).toISOString(),
  updatedAt: faker.date.recent({ days: 30 }).toISOString(),
  ...overrides,
})

export const generateExercise = (
  id?: number,
  userId?: number,
  overrides: Partial<Exercise> = {},
): Exercise => {
  const muscleGroup = faker.helpers.arrayElement(muscleGroups)
  const exerciseName = faker.helpers.arrayElement(
    exercisesByMuscleGroup[muscleGroup.name] || ['Generic Exercise'],
  )

  return {
    id: id ?? faker.number.int({ min: 1, max: 10000 }),
    user: generateUser(userId),
    name: exerciseName,
    description: faker.lorem.sentence({ min: 5, max: 15 }),
    imageUrl: faker.helpers.maybe(
      () => {
        const photoId = faker.helpers.arrayElement(validUnsplashPhotoIds)
        return `https://images.unsplash.com/photo-${photoId}?w=300&h=200&fit=crop`
      },
      { probability: 0.7 },
    ),
    muscleGroups: faker.helpers.arrayElements(muscleGroups, { min: 1, max: 3 }),
    ...overrides,
  }
}

export const generateProgressTrack = (
  id?: number,
  overrides: Partial<ProgressTrack> = {},
): ProgressTrack => ({
  id: id ?? faker.number.int({ min: 1, max: 10000 }),
  name: `Set ${faker.number.int({ min: 1, max: 5 })}`,
  note:
    faker.helpers.maybe(() => faker.lorem.sentence({ min: 2, max: 8 }), { probability: 0.4 }) || '',
  weight: faker.helpers.maybe(() => faker.number.int({ min: 45, max: 315 }), { probability: 0.8 }),
  reps: faker.number.int({ min: 1, max: 20 }),
  ...overrides,
})

export const generateWorkoutExercise = (
  id?: number,
  exerciseId?: number,
  userId?: number,
  overrides: Partial<WorkoutExercise> = {},
): WorkoutExercise => {
  const colors = [
    '#3B82F6',
    '#10B981',
    '#F59E0B',
    '#8B5CF6',
    '#EC4899',
    '#06B6D4',
    '#F97316',
    '#6366F1',
    '#EF4444',
    '#14B8A6',
  ]
  const progressTrackCount = faker.number.int({ min: 0, max: 3 })

  return {
    id: id ?? faker.number.int({ min: 1, max: 10000 }),
    exercise: generateExercise(exerciseId, userId),
    user: generateUser(userId),
    note:
      faker.helpers.maybe(() => faker.lorem.sentence({ min: 3, max: 10 }), { probability: 0.6 }) ||
      '',
    order: faker.number.int({ min: 1, max: 10 }),
    color: faker.helpers.maybe(() => faker.helpers.arrayElement(colors), { probability: 0.8 }),
    progressTracks: Array.from({ length: progressTrackCount }, () => generateProgressTrack()),
    ...overrides,
  }
}

export const generateExerciseDay = (
  id?: number,
  order?: number,
  overrides: Partial<ExerciseDay> = {},
): ExerciseDay => {
  const dayNames = [
    'Push Day',
    'Pull Day',
    'Legs Day',
    'Upper Body',
    'Lower Body',
    'Chest & Arms',
    'Back & Shoulders',
    'Full Body',
    'Cardio Day',
    'Core Focus',
  ]
  const exerciseCount = faker.number.int({ min: 0, max: 6 })

  return {
    id: id ?? faker.number.int({ min: 1, max: 10000 }),
    name: faker.helpers.arrayElement(dayNames),
    order: order ?? faker.number.int({ min: 1, max: 10 }),
    exercises: Array.from({ length: exerciseCount }, (_, index) =>
      generateWorkoutExercise(undefined, undefined, 1, { order: index + 1 }),
    ),
    ...overrides,
  }
}

export const generateTrainingPlan = (
  id?: number,
  order?: number,
  overrides: Partial<TrainingPlan> = {},
): TrainingPlan => {
  const planNames = [
    'Push/Pull/Legs Split',
    'Upper/Lower Split',
    'Full Body Routine',
    'Strength Training',
    'Hypertrophy Program',
    'Beginner Routine',
    'Advanced Split',
    'Powerlifting Program',
    'Bodybuilding Split',
  ]
  const dayCount = faker.number.int({ min: 3, max: 6 })

  return {
    id: id ?? faker.number.int({ min: 1, max: 10000 }),
    name: faker.helpers.arrayElement(planNames),
    note: faker.lorem.paragraph({ min: 1, max: 3 }),
    order: order ?? faker.number.int({ min: 1, max: 10 }),
    exerciseDays: Array.from({ length: dayCount }, (_, index) =>
      generateExerciseDay(undefined, index + 1),
    ),
    ...overrides,
  }
}

// Generate sets of mock data
export const generateUsers = (count: number = 5): User[] =>
  Array.from({ length: count }, (_, i) => generateUser(i + 1))

export const generateExercises = (count: number = 20): Exercise[] =>
  Array.from({ length: count }, (_, i) => generateExercise(i + 1, 1))

export const generateWorkoutExercises = (count: number = 15): WorkoutExercise[] =>
  Array.from({ length: count }, (_, i) => generateWorkoutExercise(i + 1, undefined, 1))

export const generateExerciseDays = (count: number = 7): ExerciseDay[] =>
  Array.from({ length: count }, (_, i) => generateExerciseDay(i + 1, i + 1))

export const generateTrainingPlans = (count: number = 3): TrainingPlan[] =>
  Array.from({ length: count }, (_, i) => generateTrainingPlan(i + 1, i + 1))

// Pre-generated mock data for immediate use
export const mockData = mockConfig.enabled
  ? {
      users: generateUsers(5),
      muscleGroups,
      exercises: generateExercises(25),
      workoutExercises: generateWorkoutExercises(20),
      exerciseDays: generateExerciseDays(8),
      trainingPlans: generateTrainingPlans(5),
    }
  : {
      users: [],
      muscleGroups: [],
      exercises: [],
      workoutExercises: [],
      exerciseDays: [],
      trainingPlans: [],
    }

// Default export for convenience
export default mockData
