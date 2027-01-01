/* eslint-disable @typescript-eslint/no-unused-vars */
// Dexie repository for Exercise
import { matchesExerciseFilters, searchExercises } from '@/utils/searchExercises'
import type { Exercise, IExercise } from '@/models/ExerciseModel.ts'
import { db } from '@/db/dexie'
import { ServiceContainer } from '@/services/ServiceContainer'
import { DexieProgressTrackRepository } from './DexieProgressTrackRepository'
import type { ExerciseFilters, IExercisePage } from '@/types'
import { DexieTrainingPlanRepository } from './DexieTrainingPlanRepository'
import { DexieExerciseDayRepository } from './DexieExerciseDayRepository'
import { logger } from '@/utils/logger'

export class DexieExerciseRepository {
  async add(item: Omit<IExercise, 'id'>): Promise<number> {
    logger.info(
      `Adding new exercise (exerciseTemplateUid: ${item.exerciseTemplateUid}, exerciseDayId: ${item.exerciseDayId})`,
    )

    const trackRepo = new DexieProgressTrackRepository()
    const result = await db.transaction(
      'rw',
      [db.exercises, db.progressTracks, db.progressData, db.logs],
      async () => {
        const { exerciseTemplate, progressTracks, ...dbItem } = item
        const exerciseId = await db.exercises.add(dbItem)

        if (progressTracks && progressTracks.length > 0) {
          for (const track of progressTracks) {
            track.exerciseId = exerciseId
            await trackRepo.add(track)
          }
        }

        return exerciseId
      },
    )

    logger.info(`Exercise added successfully (exerciseId: ${result})`)
    return result
  }

  async get(id: string | number): Promise<Exercise | undefined> {
    const exerciseTemplateRepository = ServiceContainer.getExerciseTemplateRepository()
    const progressTrackRepository = new DexieProgressTrackRepository()

    const exercise = await db.exercises.get(Number(id))
    if (!exercise) {
      return undefined
    }

    exercise.exerciseTemplate = await exerciseTemplateRepository.getByUid(
      exercise.exerciseTemplateUid,
    )
    exercise.progressTracks = await progressTrackRepository.getAllByExerciseId(exercise.id)
    return exercise
  }

  async getAll(): Promise<Exercise[]> {
    const exerciseTemplateRepository = ServiceContainer.getExerciseTemplateRepository()
    const progressTrackRepository = new DexieProgressTrackRepository()

    const exercises = await db.exercises.toArray()

    for (const exercise of exercises) {
      exercise.exerciseTemplate = await exerciseTemplateRepository.getByUid(
        exercise.exerciseTemplateUid,
      )
      exercise.progressTracks = await progressTrackRepository.getAllByExerciseId(exercise.id)
    }
    return exercises
  }

  async getAllByExerciseDayId(exerciseDayId: number): Promise<Exercise[]> {
    const exerciseTemplateRepository = ServiceContainer.getExerciseTemplateRepository()
    const progressTrackRepository = new DexieProgressTrackRepository()

    const exercises = await db.exercises.where('exerciseDayId').equals(exerciseDayId).toArray()

    for (const exercise of exercises) {
      exercise.exerciseTemplate = await exerciseTemplateRepository.getByUid(
        exercise.exerciseTemplateUid,
      )
      exercise.progressTracks = await progressTrackRepository.getAllByExerciseId(exercise.id)
    }

    exercises.sort((a, b) => (a.order || 0) - (b.order || 0))
    return exercises
  }

  async update(item: Partial<Exercise>): Promise<number> {
    logger.info(`Updating exercise (exerciseId: ${item.id})`)

    const result = await db.transaction(
      'rw',
      [db.exercises, db.progressTracks, db.progressData, db.logs],
      async () => {
        const trackRepo = new DexieProgressTrackRepository()
         
        const { id, exerciseTemplate, progressTracks, ...dbItem } = item
        const success = await db.exercises.update(id!, dbItem)

        if (progressTracks !== undefined) {
          await trackRepo.updateProgressTracksForExercise(id!, progressTracks)
        }
        if (success === 1) {
          return id!
        }
        return success
      },
    )

    logger.info(`Exercise updated successfully (exerciseId: ${item.id}, result: ${result})`)
    return result
  }

  async bulkUpdate(items: Partial<Exercise>[]): Promise<number> {
    logger.info(`Bulk updating exercises (exerciseCount: ${items.length})`)

    // Validate that all items have IDs for updating
    for (const item of items) {
      if (!item.id) {
        throw new Error('All items must have an ID for bulk update')
      }
    }

    const exerciseToUpdate = items.map((item) => {
      const { id, exerciseTemplate, ...rest} = item
      return {
        key: id!,
        changes: rest
      }
    })
    const result = await db.transaction(
      'rw',
      [db.exercises, db.progressTracks, db.progressData, db.logs],
      async () => {
        return db.exercises.bulkUpdate(exerciseToUpdate)
      },
    )

    logger.info(`Bulk update successful (exerciseCount: ${items.length}, result: ${result})`)
    return result
  }


  async delete(id: string | number): Promise<boolean> {
    logger.info(`Deleting exercise (exerciseId: ${id})`)

    const trackRepo = new DexieProgressTrackRepository()
    const result = await db.transaction(
      'rw',
      [db.exercises, db.progressTracks, db.progressData, db.logs],
      async () => {
        const exerciseId = Number(id)
        await db.exercises.delete(exerciseId)
        await trackRepo.deleteFullCascadeByExerciseId(exerciseId)
        return true
      },
    )

    logger.info(`Exercise deleted successfully (exerciseId: ${id})`)
    return result
  }

  async deleteFullCascadeByExerciseDayId(exerciseDayId: number): Promise<boolean> {
    logger.info(
      `Deleting all exercises for exercise day with cascade (exerciseDayId: ${exerciseDayId})`,
    )

    const trackRepo = new DexieProgressTrackRepository()
    const result = await db.transaction(
      'rw',
      [db.exercises, db.progressTracks, db.progressData, db.logs],
      async () => {
        const exercises = await db.exercises.where('exerciseDayId').equals(exerciseDayId).toArray()
        logger.debug(
          `Found exercises to delete (exerciseDayId: ${exerciseDayId}, exerciseCount: ${exercises.length})`,
        )

        for (const exercise of exercises) {
          await trackRepo.deleteFullCascadeByExerciseId(exercise.id!)
        }
        await db.exercises.where('exerciseDayId').equals(exerciseDayId).delete()
        return true
      },
    )

    logger.info(
      `All exercises deleted successfully for exercise day (exerciseDayId: ${exerciseDayId})`,
    )
    return result
  }

  async undefineExerciseDayId(exerciseDayId: number): Promise<boolean> {
    logger.info(`Undefining exerciseDayId for all exercises (exerciseDayId: ${exerciseDayId})`)

    const result = await db.transaction('rw', [db.exercises, db.logs], async () => {
      const exercises = await db.exercises.where('exerciseDayId').equals(exerciseDayId).toArray()
      logger.debug(
        `Found exercises to undefine exerciseDayId (exerciseDayId: ${exerciseDayId}, exerciseCount: ${exercises.length})`,
      )

      for (const exercise of exercises) {
        await db.exercises.update(exercise.id!, { exerciseDayId: undefined })
      }
      return true
    })

    logger.info(
      `ExerciseDayId undefined successfully for all exercises (exerciseDayId: ${exerciseDayId})`,
    )
    return result
  }

  async getCountByExerciseDayId(exerciseDayId: number): Promise<number> {
    return await db.exercises.where('exerciseDayId').equals(exerciseDayId).count()
  }

  async getPaginated(
    filters: ExerciseFilters = {},
    pagination = { page: 1, pageSize: 20 },
  ): Promise<IExercisePage> {
    const query = db.exercises.toCollection()
    if (filters.typeFilter === 'assigned' || filters.typeFilter === 'unassigned') {
      query.filter((exercise) => this.matchesAssignment(exercise, filters))
    }
    const exercises = await query.toArray()
    await this.attachExerciseTemplate(exercises)
    return this.paginate(exercises, filters, pagination)
  }

  matchesAssignment(exercise: Exercise, filters: ExerciseFilters): boolean {
    if (filters.typeFilter === 'assigned') return exercise.exerciseDayId != null
    if (filters.typeFilter === 'unassigned') return !exercise.exerciseDayId
    return true
  }

  async paginate(
    exercises: Exercise[],
    filters: ExerciseFilters,
    pagination: { page: number; pageSize: number },
  ): Promise<IExercisePage> {
    const getName = (exercise: Exercise): string => exercise.exerciseTemplate?.name ?? ''
    const searchTerm = filters.searchQuery?.trim()
    let matches = exercises.filter(
      ({ exerciseTemplate }) => exerciseTemplate && matchesExerciseFilters(exerciseTemplate, filters),
    )

    if (searchTerm) {
      matches = searchExercises(matches, searchTerm, getName)
    } else {
      matches.sort((a, b) => getName(a).localeCompare(getName(b)))
    }

    const total = matches.length
    const { pageSize } = pagination
    const totalPages = Math.ceil(total / pageSize)
    const page = Math.min(pagination.page, totalPages || 1)
    const offset = (page - 1) * pageSize
    const data = matches.slice(offset, offset + pageSize)
    await this.attachExerciseDayAndTrainingPlan(
      data.filter((exercise) => exercise.exerciseDayId && !exercise.exerciseDay),
    )
    await this.attachProgressTracksWithLatestData(data.filter((exercise) => !exercise.progressTracks))

    return {
      exercises,
      data,
      pagination: {
        page,
        pageSize,
        total,
        totalPages,
        hasNext: page * pageSize < total,
        hasPrev: page > 1,
      },
    }
  }

  async attachExerciseTemplate(exercises: Exercise[] | Exercise): Promise<Exercise[] | Exercise> {
    const exerciseTemplateRepository = ServiceContainer.getExerciseTemplateRepository()
    if (Array.isArray(exercises)) {
      return Promise.all(
        exercises.map(async (exercise) => {
          exercise.exerciseTemplate = await exerciseTemplateRepository.getByUid(
            exercise.exerciseTemplateUid,
          )
          return exercise
        }),
      )
    } else {
      exercises.exerciseTemplate = await exerciseTemplateRepository.getByUid(
        exercises.exerciseTemplateUid,
      )
      return exercises
    }
  }

  async attachExerciseDayAndTrainingPlan(
    exercises: Exercise[] | Exercise,
  ): Promise<Exercise[] | Exercise> {
    const exerciseDayRepository = new DexieExerciseDayRepository()
    const trainingPlanRepository = new DexieTrainingPlanRepository()

    if (Array.isArray(exercises)) {
      return Promise.all(
        exercises.map(async (exercise) => {
          if (exercise.exerciseDayId !== undefined) {
            exercise.exerciseDay = await exerciseDayRepository.get(exercise.exerciseDayId)
            const day =
              exercise.exerciseDayId !== undefined
                ? await exerciseDayRepository.get(exercise.exerciseDayId)
                : undefined
            if (day) {
              exercise.trainingPlan = await trainingPlanRepository.get(day.trainingPlanId)
              return exercise
            }
          }
          return exercise
        }),
      )
    } else {
      if (exercises.exerciseDayId !== undefined) {
        exercises.exerciseDay = await exerciseDayRepository.get(exercises.exerciseDayId)
        const day =
          exercises.exerciseDayId !== undefined
            ? await exerciseDayRepository.get(exercises.exerciseDayId)
            : undefined
        if (day) {
          exercises.trainingPlan = await trainingPlanRepository.get(day.trainingPlanId)
          return exercises
        }
      }
      return exercises
    }
  }

  async attachProgressTracksWithLatestData(
    exercises: Exercise[] | Exercise,
  ): Promise<Exercise[] | Exercise> {
    const progressTrackRepository = new DexieProgressTrackRepository()
    if (Array.isArray(exercises)) {
      return Promise.all(
        exercises.map(async (exercise) => {
          exercise.progressTracks = await progressTrackRepository.getAllByExerciseId(exercise.id)
          return exercise
        }),
      )
    } else {
      exercises.progressTracks = await progressTrackRepository.getAllByExerciseId(exercises.id)
      return exercises
    }
  }
}
