// db.ts
import Dexie, { type EntityTable } from 'dexie'

// Models
import type { User } from '@/models/UserModel'
import type { TrainingPlan } from '@/models/TrainingPlanModel'
import type { ExerciseDay } from '@/models/ExerciseDayModel'
import type { WorkoutExercise } from '@/models/WorkoutExerciseModel'
import type { ProgressTrack, ProgressData } from '@/models/ProgressTrackModel'
import type { Exercise } from '@/models/ExerciseModel'
import type { MuscleGroup } from '@/models/MuscleGroupModel'
import type { ExerciseMuscleGroup } from '@/models/ExerciseMuscleGroupModel'

export class AppDB extends Dexie {
  users!: EntityTable<User, 'id'>
  trainingPlans!: EntityTable<TrainingPlan, 'id'>
  exerciseDays!: EntityTable<ExerciseDay, 'id'>
  workoutExercises!: EntityTable<WorkoutExercise, 'id'>
  progressTracks!: EntityTable<ProgressTrack, 'id'>
  progressData!: EntityTable<ProgressData, 'id'>
  exercises!: EntityTable<Exercise, 'id'>
  muscleGroups!: EntityTable<MuscleGroup, 'id'>
  exerciseMuscleGroups!: EntityTable<ExerciseMuscleGroup, 'id'>

  constructor() {
    super('AppDB')

    this.version(1).stores({
      users: '++id, name, email',
      trainingPlans: '++id, userId, name',
      exerciseDays: '++id, trainingPlanId, name',
      workoutExercises: '++id, exerciseId, userId, exerciseDayId',
      progressTracks: '++id, workoutExerciseId',
      progressData: '++id, progressTrackId, [workoutExerciseId+createdAt]',
      exercises: '++id, userId, imageUrl, name',
      muscleGroups: '++id, name',
      exerciseMuscleGroups: '++id, exerciseId, muscleGroupId, [exerciseId+muscleGroupId]',
    })
  }
}
export const db = new AppDB()
