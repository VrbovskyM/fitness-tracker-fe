import { DexieExerciseTemplateRepository } from '@/repositories/dexie/DexieExerciseTemplateRepository.ts'
import { DexieMuscleRepository } from '@/repositories/dexie/DexieMuscleRepository.ts'
import { DexieTrainingPlanRepository } from '@/repositories/dexie/DexieTrainingPlanRepository'
import { DexieExerciseDayRepository } from '@/repositories/dexie/DexieExerciseDayRepository'
import { DexieExerciseRepository } from '@/repositories/dexie/DexieExerciseRepository.ts'
import { DexieProgressTrackRepository } from '@/repositories/dexie/DexieProgressTrackRepository'
import { DexieUserRepository } from '@/repositories/dexie/DexieUserRepository'
import { DexieBodyPartRepository } from '@/repositories/dexie/DexieBodyPartRepository'
import { DexieEquipmentRepository } from '@/repositories/dexie/DexieEquipmentRepository'

export class ServiceContainer {
  // Repository instances
  private static bodyPartRepository: DexieBodyPartRepository
  private static equipmentRepository: DexieEquipmentRepository
  private static exerciseTemplateRepository: DexieExerciseTemplateRepository
  private static muscleGroupRepository: DexieMuscleRepository
  private static trainingPlanRepository: DexieTrainingPlanRepository
  private static exerciseDayRepository: DexieExerciseDayRepository
  private static exerciseRepository: DexieExerciseRepository
  private static progressTrackRepository: DexieProgressTrackRepository
  private static userRepository: DexieUserRepository

  // Repository getters
  static getExerciseTemplateRepository(): DexieExerciseTemplateRepository {
    if (!this.exerciseTemplateRepository) {
      this.exerciseTemplateRepository = new DexieExerciseTemplateRepository()
    }
    return this.exerciseTemplateRepository
  }

  static getMuscleGroupRepository(): DexieMuscleRepository {
    if (!this.muscleGroupRepository) {
      this.muscleGroupRepository = new DexieMuscleRepository()
    }
    return this.muscleGroupRepository
  }

  static getTrainingPlanRepository(): DexieTrainingPlanRepository {
    if (!this.trainingPlanRepository) {
      this.trainingPlanRepository = new DexieTrainingPlanRepository()
    }
    return this.trainingPlanRepository
  }

  static getExerciseDayRepository(): DexieExerciseDayRepository {
    if (!this.exerciseDayRepository) {
      this.exerciseDayRepository = new DexieExerciseDayRepository()
    }
    return this.exerciseDayRepository
  }

  static getExerciseRepository(): DexieExerciseRepository {
    if (!this.exerciseRepository) {
      this.exerciseRepository = new DexieExerciseRepository()
    }
    return this.exerciseRepository
  }

  static getProgressTrackRepository(): DexieProgressTrackRepository {
    if (!this.progressTrackRepository) {
      this.progressTrackRepository = new DexieProgressTrackRepository()
    }
    return this.progressTrackRepository
  }

  static getUserRepository(): DexieUserRepository {
    if (!this.userRepository) {
      this.userRepository = new DexieUserRepository()
    }
    return this.userRepository
  }
  static getBodyPartRepository(): DexieBodyPartRepository {
    if (!this.bodyPartRepository) {
      this.bodyPartRepository = new DexieBodyPartRepository()
    }
    return this.bodyPartRepository
  }
  static getEquipmentRepository(): DexieEquipmentRepository {
    if (!this.equipmentRepository) {
      this.equipmentRepository = new DexieEquipmentRepository()
    }
    return this.equipmentRepository
  }
}
