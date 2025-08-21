// db.ts
import Dexie, { type EntityTable } from 'dexie'

// Models
import { User } from '@/models/UserModel'
import { TrainingPlan } from '@/models/TrainingPlanModel'
import { ExerciseDay } from '@/models/ExerciseDayModel'
import { Exercise } from '@/models/ExerciseModel'
import { ProgressTrack, ProgressData } from '@/models/ProgressTrackModel'
import { ExerciseTemplate } from '@/models/ExerciseTemplateModel'
import { MuscleGroup } from '@/models/MuscleGroupModel'
import { ExerciseTemplateMuscleGroup } from '@/models/ExerciseTemplateMuscleGroupModel'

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
    this.users.mapToClass(User)
    this.trainingPlans.mapToClass(TrainingPlan)
    this.exerciseDays.mapToClass(ExerciseDay)
    this.exercises.mapToClass(Exercise)
    this.progressTracks.mapToClass(ProgressTrack)
    this.progressData.mapToClass(ProgressData)
    this.exerciseTemplates.mapToClass(ExerciseTemplate)
    this.muscleGroups.mapToClass(MuscleGroup)
    this.exerciseTemplateMuscleGroups.mapToClass(ExerciseTemplateMuscleGroup)
  }
}
export const db = new AppDB()
