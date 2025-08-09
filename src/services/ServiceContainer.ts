import { DexieExerciseRepository } from '@/repositories/dexie/DexieExerciseRepository'
import { DexieMuscleGroupRepository } from '@/repositories/dexie/DexieMuscleGroupRepository'
import { DexieTrainingPlanRepository } from '@/repositories/dexie/DexieTrainingPlanRepository'
import { DexieExerciseDayRepository } from '@/repositories/dexie/DexieExerciseDayRepository'
import { DexieWorkoutExerciseRepository } from '@/repositories/dexie/DexieWorkoutExerciseRepository'
import { DexieProgressTrackRepository } from '@/repositories/dexie/DexieProgressTrackRepository'
import { DexieUserRepository } from '@/repositories/dexie/DexieUserRepository'
import type { IExerciseRepository } from '@/repositories/interfaces/IExerciseRepository'
import type { IMuscleGroupRepository } from '@/repositories/interfaces/IMuscleGroupRepository'
import type { ITrainingPlanRepository } from '@/repositories/interfaces/ITrainingPlanRepository'
import type { IExerciseDayRepository } from '@/repositories/interfaces/IExerciseDayRepository'
import type { IWorkoutExerciseRepository } from '@/repositories/interfaces/IWorkoutExerciseRepository'
import type { IProgressTrackRepository } from '@/repositories/interfaces/IProgressTrackRepository'
import type { IUserRepository } from '@/repositories/interfaces/IUserRepository'
import { ExerciseService } from './ExerciseService'
import { MuscleGroupService } from './MuscleGroupService'
import { TrainingPlanService } from './TrainingPlanService'
import { ExerciseDayService } from './ExerciseDayService'
import { WorkoutExerciseService } from './WorkoutExerciseService'
import { ProgressTrackService } from './ProgressTrackService'
import { UserService } from './UserService'

export class ServiceContainer {
  // Repository instances
  private static exerciseRepository: IExerciseRepository
  private static muscleGroupRepository: IMuscleGroupRepository
  private static trainingPlanRepository: ITrainingPlanRepository
  private static exerciseDayRepository: IExerciseDayRepository
  private static workoutExerciseRepository: IWorkoutExerciseRepository
  private static progressTrackRepository: IProgressTrackRepository
  private static userRepository: IUserRepository

  // Repository getters
  static getExerciseRepository(): IExerciseRepository {
    if (!this.exerciseRepository) {
      this.exerciseRepository = new DexieExerciseRepository()
    }
    return this.exerciseRepository
  }

  static getMuscleGroupRepository(): IMuscleGroupRepository {
    if (!this.muscleGroupRepository) {
      this.muscleGroupRepository = new DexieMuscleGroupRepository()
    }
    return this.muscleGroupRepository
  }

  static getTrainingPlanRepository(): ITrainingPlanRepository {
    if (!this.trainingPlanRepository) {
      this.trainingPlanRepository = new DexieTrainingPlanRepository()
    }
    return this.trainingPlanRepository
  }

  static getExerciseDayRepository(): IExerciseDayRepository {
    if (!this.exerciseDayRepository) {
      this.exerciseDayRepository = new DexieExerciseDayRepository()
    }
    return this.exerciseDayRepository
  }

  static getWorkoutExerciseRepository(): IWorkoutExerciseRepository {
    if (!this.workoutExerciseRepository) {
      this.workoutExerciseRepository = new DexieWorkoutExerciseRepository()
    }
    return this.workoutExerciseRepository
  }

  static getProgressTrackRepository(): IProgressTrackRepository {
    if (!this.progressTrackRepository) {
      this.progressTrackRepository = new DexieProgressTrackRepository()
    }
    return this.progressTrackRepository
  }

  static getUserRepository(): IUserRepository {
    if (!this.userRepository) {
      this.userRepository = new DexieUserRepository()
    }
    return this.userRepository
  }
}
