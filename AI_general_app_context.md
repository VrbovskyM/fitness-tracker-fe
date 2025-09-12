# 1. Application Overview

The application is a progressive web app (PWA) with a local-first approach. It can optionally sync with a backend server when the user creates an account. It functions as a fitness tracker for managing training plans and tracking progress.

# 2. Main Functionality

Users can:

- Create training plans (name, note)
- Manage exercise days within each training plan
- Manage exercises within each exercise day
- Add any number of sets / progress tracks to each exercise (weight, repetitions, note)
- Reorder training plans, exercise days, exercises and progress tracks
- Keep history of progress tracks and display progress graphs
- Select exercises from a predefined exercise database or create custom exercises

# 3. Key Concepts

**ExerciseTemplate**  
Template of an exercise containing: image, name, body parts, equipment, target muscles, secondary muscles, and a flag `isCustom`.

**Exercise**  
Instance of an exercise placed by the user into a training plan under an exercise day. Every exercise must be linked to an `ExerciseTemplate`; it cannot exist without one.

# 4. Data Models

````ts
export class TrainingPlan {
  id: number
  name: string
  note?: string
  order: number
  exerciseDays?: ExerciseDay[]
}

export class ExerciseDay {
  id: number
  trainingPlanId: number
  name: string
  order: number
  exercises?: Exercise[]
}

export class ExerciseTemplate {
  id: number
  exerciseTemplateId?: string
  name: string
  gifUrl?: string
  targetMuscles?: string[]
  secondaryMuscles?: string[]
  bodyParts?: string[]
  equipments?: string[]
  instructions?: string
  user?: User
  isCustom: boolean
}

export class Exercise {
  id: number
  userId?: number
  exerciseTemplateId: number
  exerciseDayId?: number
  order: number
  note?: string
  color?: string
  exerciseTemplate?: ExerciseTemplate
  progressTracks?: ProgressTrack[]
  trainingPlan?: TrainingPlan
  exerciseDay?: ExerciseDay
  user?: User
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
}

export class Muscle {
  id: number
  name: string
}

export class Equipment {
  id: number
  name: string
}

export class BodyPart {
  id: number
  name: string
}

export class LogModel {
  id?: number
  message: string
  level: 'debug' | 'info' | 'warn' | 'error'
  timestamp: string
  stack?: string
  source?: string
  userId?: string
  url?: string
  userAgent?: string
  sessionId?: string
  clientId?: string
  clientVersion?: string
  additionalData?: Record<string, string> | string
}

export class ExerciseTemplate {
  id: number
  exerciseTemplateId?: string
  name: string
  gifUrl?: string
  targetMuscles?: string[]
  secondaryMuscles?: string[]
  bodyParts?: string[]
  equipments?: string[]
  instructions?: string
  user?: User
  isCustom: boolean
}
export class Exercise {
  id: number
  userId?: number
  exerciseTemplateId: number
  exerciseDayId?: number
  order: number
  note?: string
  color?: string
  exerciseTemplate?: ExerciseTemplate
  progressTracks?: ProgressTrack[]
  trainingPlan?: TrainingPlan
  exerciseDay?: ExerciseDay
  user?: Userexport class ExerciseDay {
  id: number
  trainingPlanId: number
  name: string
  order: number
  exercises?: Exercise[]
}
}export class Equipment {
  id: number
  name: string
}
export class BodyPart {
  id: number
  name: string
}```
````
