// db.ts
import Dexie, { type EntityTable } from 'dexie'

// Models
import { User } from '@/models/UserModel'
import { TrainingPlan } from '@/models/TrainingPlanModel'
import { ExerciseDay } from '@/models/ExerciseDayModel'
import { Exercise } from '@/models/ExerciseModel'
import { ProgressTrack, ProgressData } from '@/models/ProgressTrackModel'
import { ExerciseTemplate } from '@/models/ExerciseTemplateModel'
import { Muscle } from '@/models/MuscleModel.ts'
import { BodyPart } from '@/models/BodyPartModel.ts'
import { Equipment } from '@/models/EquipmentModel.ts'
import { LogModel } from '@/models/LogModel.ts'
import { populateInitialData } from './populateDexie'
import { Units } from '@/types'

export class TrackGainzDB extends Dexie {
  users!: EntityTable<User, 'id'>

  trainingPlans!: EntityTable<TrainingPlan, 'id'>
  exerciseDays!: EntityTable<ExerciseDay, 'id'>
  exercises!: EntityTable<Exercise, 'id'>
  progressTracks!: EntityTable<ProgressTrack, 'id'>
  progressData!: EntityTable<ProgressData, 'id'>

  muscles!: EntityTable<Muscle, 'id'>
  bodyParts!: EntityTable<BodyPart, 'id'>
  equipments!: EntityTable<Equipment, 'id'>

  exerciseTemplates!: EntityTable<ExerciseTemplate, 'id'>

  logs!: EntityTable<LogModel, 'id'>

  constructor() {
    super('TrackGainzDB')

    this.version(7)
      .stores({
        users: '++id, name, email, theme, units, announcements',
        trainingPlans: '++id, userId, name',
        exerciseDays: '++id, trainingPlanId, name',
        exercises: '++id, exerciseTemplateId, userId, exerciseDayId, *sharingDataWith',
        progressTracks: '++id, exerciseId',
        progressData: '++id, progressTrackId, [exerciseId+createdAt]',
        exerciseTemplates:
          '++id, userId, gifUrl, name, *targetMuscles, *secondaryMuscles, *bodyParts, *equipments, isCustom, instructions',
        muscles: '++id, name',
        bodyParts: '++id, name',
        equipments: '++id, name',
        logs: '++id, timestamp, level, message, sessionId, userAgent, userId',
      })
      .upgrade(async (tx) => {
        // Ensure existing users have required defaults
        await tx
          .table('users')
          .toCollection()
          .modify((user) => {
            if (!user.units) user.units = Units.METRIC
          })

        const userCount = await tx.table('users').count()
        if (userCount === 0) {
          await tx.table('users').add({ units: Units.METRIC })
        }
      })

    this.version(8).upgrade(async (tx) => {
      const userCount = await tx.table('users').count()
      if (userCount === 0) {
        await tx.table('users').add({ units: Units.METRIC})
      }
    })

    this.on('populate', () => {
      return populateInitialData()
    })

    this.users.mapToClass(User)
    // exercise things
    this.trainingPlans.mapToClass(TrainingPlan)
    this.exerciseDays.mapToClass(ExerciseDay)
    this.exercises.mapToClass(Exercise)
    this.progressTracks.mapToClass(ProgressTrack)
    this.progressData.mapToClass(ProgressData)
    // ex template things
    this.exerciseTemplates.mapToClass(ExerciseTemplate)
    this.muscles.mapToClass(Muscle)
    this.bodyParts.mapToClass(BodyPart)
    this.equipments.mapToClass(Equipment)
  }
}
export const db = new TrackGainzDB()
