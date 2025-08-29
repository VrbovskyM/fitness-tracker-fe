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
import { ExerciseTemplateTargetMuscle } from '@/models/ExerciseTemplateTargetMuscleModel'
import { ExerciseTemplateSecondaryMuscle } from '@/models/ExerciseTemplateSecondaryMuscleModel'
import { ExerciseTemplateBodyPart } from '@/models/ExerciseTemplateBodyPartModel'
import { ExerciseTemplateEquipment } from '@/models/ExerciseTemplateEquipment'
import { populateInitialData } from './populateDexie'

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

  // Junction tables
  exerciseTemplateTargetMuscles!: EntityTable<ExerciseTemplateTargetMuscle, 'id'>
  exerciseTemplateSecondaryMuscles!: EntityTable<ExerciseTemplateSecondaryMuscle, 'id'>
  exerciseTemplateBodyParts!: EntityTable<ExerciseTemplateBodyPart, 'id'>
  exerciseTemplateEquipments!: EntityTable<ExerciseTemplateEquipment, 'id'>

  logs!: EntityTable<{ id?: number; data: string }, 'id'>

  constructor() {
    super('TrackGainzDB')

    this.version(1).stores({
      users: '++id, name, email',
      trainingPlans: '++id, userId, name',
      exerciseDays: '++id, trainingPlanId, name',
      exercises: '++id, exerciseTemplateId, userId, exerciseDayId',
      progressTracks: '++id, exerciseId',
      progressData: '++id, progressTrackId, [exerciseId+createdAt]',
      exerciseTemplates: '++id, userId, imageUrl, name',
      muscles: '++id, name',
      bodyParts: '++id, name',
      equipments: '++id, name',
      exerciseTemplateBodyParts:
        '++id, exerciseTemplateId, bodyPartId, [exerciseTemplateId+bodyPartId]',
      exerciseTemplateEquipments:
        '++id, exerciseTemplateId, equipmentId, [exerciseTemplateId+equipmentId]',
      exerciseTemplateTargetMuscles:
        '++id, exerciseTemplateId, targetMuscleId, [exerciseTemplateId+targetMuscleId]',
      exerciseTemplateSecondaryMuscles:
        '++id, exerciseTemplateId, secondaryMuscleId, [exerciseTemplateId+secondaryMuscleId]',
      logs: '++id',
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
    // Junction tables
    this.exerciseTemplateTargetMuscles.mapToClass(ExerciseTemplateTargetMuscle)
    this.exerciseTemplateSecondaryMuscles.mapToClass(ExerciseTemplateSecondaryMuscle)
    this.exerciseTemplateBodyParts.mapToClass(ExerciseTemplateBodyPart)
    this.exerciseTemplateEquipments.mapToClass(ExerciseTemplateEquipment)
  }
}
export const db = new TrackGainzDB()
