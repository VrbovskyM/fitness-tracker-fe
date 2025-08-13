// db.ts
import Dexie, { type EntityTable } from 'dexie'

// Models
import type { User } from '@/models/UserModel'
import type { TrainingPlan } from '@/models/TrainingPlanModel'
import type { ExerciseDay } from '@/models/ExerciseDayModel'
import type { Exercise } from '@/models/ExerciseModel.ts'
import type { ProgressTrack, ProgressData } from '@/models/ProgressTrackModel'
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel.ts'
import type { MuscleGroup } from '@/models/MuscleGroupModel'
import type { ExerciseTemplateMuscleGroup } from '@/models/ExerciseTemplateMuscleGroupModel.ts'

export class AppDB extends Dexie {
  users!: EntityTable<User, 'id'>
  trainingPlans!: EntityTable<TrainingPlan, 'id'>
  exerciseDays!: EntityTable<ExerciseDay, 'id'>
  exercises!: EntityTable<Exercise, 'id'>
  progressTracks!: EntityTable<ProgressTrack, 'id'>
  progressData!: EntityTable<ProgressData, 'id'>
  exerciseTemplates!: EntityTable<ExerciseTemplate, 'id'>
  muscleGroups!: EntityTable<MuscleGroup, 'id'>
  exerciseTemplateMuscleGroups!: EntityTable<ExerciseTemplateMuscleGroup, 'id'>
  logs!: EntityTable<{ id?: number; data: string }, 'id'>

  constructor() {
    super('AppDB')

    this.version(1).stores({
      users: '++id, name, email',
      trainingPlans: '++id, userId, name',
      exerciseDays: '++id, trainingPlanId, name',
      exercises: '++id, exerciseTemplateId, userId, exerciseDayId',
      progressTracks: '++id, exerciseId',
      progressData: '++id, progressTrackId, [exerciseId+createdAt]',
      exerciseTemplates: '++id, userId, imageUrl, name',
      muscleGroups: '++id, name',
      exerciseTemplateMuscleGroups:
        '++id, exerciseTemplateId, muscleGroupId, [exerciseTemplateId+muscleGroupId]',
      logs: '++id',
    })
  }
}
export const db = new AppDB()
