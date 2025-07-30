# Mock Data System

This folder contains a comprehensive mock data system for the fitness tracker app with **easy enable/disable functionality**.

## 🚀 Quick Start - Enable/Disable Mocks

**To disable all mocks across the app:**

1. Open `src/mocks/config.ts`
2. Change `USE_MOCK_DATA` from `true` to `false`
3. That's it! All mocks are now disabled.

```typescript
// src/mocks/config.ts
export const USE_MOCK_DATA = false // Disables all mocks
```

## Files

### `config.ts` - Mock Configuration

Controls whether mocks are enabled or disabled globally.

### `faker.ts` - Main Mock Data Generator

Uses `@faker-js/faker` to generate realistic, random mock data. Features:

- Type-safe generators for all interfaces
- Realistic data (names, dates, descriptions, exercise names)
- Configurable overrides for customization
- Seeded for consistent results during development
- Pre-generated datasets ready to use

### `index.ts` - Clean Exports

Re-exports everything from `faker.ts` for convenient importing.

### `utils.ts` - Helper Functions

Utility functions and examples for working with mock data.

### `README.md` - Documentation

This file explaining how to use the mock data system.

## Usage Examples

### Basic Usage

```typescript
import mockData from '@/mocks'
// or
import { mockData } from '@/mocks'

// Use pre-generated data
const users = mockData.users
const exercises = mockData.exercises
const trainingPlans = mockData.trainingPlans
```

### Generate New Data

```typescript
import { generateUser, generateExercise, generateTrainingPlan } from '@/mocks'

// Generate a new user
const newUser = generateUser()

// Generate exercise with custom name
const customExercise = generateExercise(123, 1, {
  name: 'Custom Push-ups',
  description: 'My custom exercise',
})

// Generate training plan with custom name
const customPlan = generateTrainingPlan(456, {
  name: 'My Custom Plan',
  note: 'This is my custom training plan',
})
```

### Utility Functions

```typescript
import { createCustomExercise, createQuickPlan } from '@/mocks/utils'

// Create a custom exercise
const exercise = createCustomExercise('Burpees', 'Full body cardio exercise')

// Create a quick training plan
const plan = createQuickPlan('Morning Routine', ['Push-ups', 'Squats', 'Plank'])
```

## Available Types

- **User**: App users with realistic names, emails, and avatars
- **Exercise**: Exercise templates with muscle groups and descriptions
- **WorkoutExercise**: Exercise instances in workouts with colors and progress
- **ProgressTrack**: Sets/reps/weight tracking data
- **ExerciseDay**: Workout days with exercises
- **TrainingPlan**: Complete training programs
- **MuscleGroup**: Predefined muscle group categories

## Features

### Realistic Data

- Names from faker.js person generator
- Proper email addresses
- Random avatars from Unsplash
- Exercise names grouped by muscle groups
- Realistic weight and rep ranges

### Type Safety

All generators are fully typed and return the correct TypeScript interfaces.

### Consistent Results

Faker is seeded with a fixed value (`12345`) for consistent results during development.

### Customizable

All generators accept override objects to customize specific properties:

```typescript
const user = generateUser(123, {
  name: 'John Doe',
  email: 'john@example.com',
})
```

## Integration

Components automatically use centralized mock data:

- `TrainingPlanDetailView.vue` → Uses `mockData.trainingPlans[0]`
- `CreateExerciseForm.vue` → Uses `muscleGroups` from faker.ts

## Development Tools

Run `generateDevelopmentData()` in the browser console to see sample generated data:

```typescript
import { generateDevelopmentData } from '@/mocks/utils'
generateDevelopmentData() // Logs sample data to console
```
