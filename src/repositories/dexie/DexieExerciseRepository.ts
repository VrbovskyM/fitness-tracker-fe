// Dexie repository for Exercise
import type { Exercise } from '@/models/ExerciseModel.ts'
import { db } from '@/db/dexie'
import type { ProgressData, ProgressTrack } from '@/models/ProgressTrackModel'
import { DexieExerciseTemplateRepository } from './DexieExerciseTemplateRepository'
import { DexieProgressTrackRepository } from './DexieProgressTrackRepository'
import type { ExerciseFilters } from '@/types'
import type { Dexie } from 'dexie'
import { DexieTrainingPlanRepository } from './DexieTrainingPlanRepository'
import { DexieExerciseDayRepository } from './DexieExerciseDayRepository'

export class DexieExerciseRepository {
  async add(item: Exercise): Promise<string | number | undefined> {
    const trackRepo = new DexieProgressTrackRepository()
    return await db.transaction(
      'rw',
      db.exercises,
      db.progressTracks,
      db.progressData,
      async () => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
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
  }

  async get(id: string | number): Promise<Exercise | undefined> {
    const exerciseTemplateRepository = new DexieExerciseTemplateRepository()
    const progressTrackRepository = new DexieProgressTrackRepository()

    const exercise = await db.exercises.get(Number(id))
    if (!exercise) return undefined

    exercise.exerciseTemplate = await exerciseTemplateRepository.getById(
      exercise.exerciseTemplateId,
    )
    exercise.progressTracks = await progressTrackRepository.getAllByExerciseId(exercise.id)

    return exercise
  }

  async getAll(): Promise<Exercise[]> {
    const exerciseTemplateRepository = new DexieExerciseTemplateRepository()
    const progressTrackRepository = new DexieProgressTrackRepository()

    const exercises = await db.exercises.toArray()

    for (const exercise of exercises) {
      exercise.exerciseTemplate = await exerciseTemplateRepository.getById(
        exercise.exerciseTemplateId,
      )
      exercise.progressTracks = await progressTrackRepository.getAllByExerciseId(exercise.id)
    }
    return exercises
  }

  async getAllByExerciseDayId(exerciseDayId: number): Promise<Exercise[]> {
    const exerciseTemplateRepository = new DexieExerciseTemplateRepository()
    const progressTrackRepository = new DexieProgressTrackRepository()

    const exercises = await db.exercises.where('exerciseDayId').equals(exerciseDayId).toArray()

    for (const exercise of exercises) {
      exercise.exerciseTemplate = await exerciseTemplateRepository.getById(
        exercise.exerciseTemplateId,
      )
      exercise.progressTracks = await progressTrackRepository.getAllByExerciseId(exercise.id)
    }

    exercises.sort((a, b) => (a.order || 0) - (b.order || 0))
    return exercises
  }

  async update(item: Partial<Exercise>): Promise<number> {
    return db.transaction('rw', db.exercises, db.progressTracks, db.progressData, async () => {
      const trackRepo = new DexieProgressTrackRepository()
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { id, exerciseTemplate, progressTracks, ...dbItem } = item
      const success = await db.exercises.update(id!, dbItem)

      if (progressTracks !== undefined) {
        await trackRepo.updateProgressTracksForExercise(id!, progressTracks)
      }
      if (success === 1) {
        return id!
      }
      return success
    })
  }

  async delete(id: string | number): Promise<boolean> {
    const trackRepo = new DexieProgressTrackRepository()
    return db.transaction('rw', db.exercises, db.progressTracks, db.progressData, async () => {
      const exerciseId = Number(id)
      await db.exercises.delete(exerciseId)
      await trackRepo.deleteFullCascadeByExerciseId(exerciseId)
      return true
    })
  }

  async deleteFullCascadeByExerciseDayId(exerciseDayId: number): Promise<boolean> {
    const trackRepo = new DexieProgressTrackRepository()
    return db.transaction('rw', db.exercises, db.progressTracks, db.progressData, async () => {
      const exercises = await db.exercises.where('exerciseDayId').equals(exerciseDayId).toArray()
      for (const exercise of exercises) {
        await trackRepo.deleteFullCascadeByExerciseId(exercise.id!)
      }
      await db.exercises.where('exerciseDayId').equals(exerciseDayId).delete()
      return true
    })
  }

  async undefineExerciseDayId(exerciseDayId: number): Promise<boolean> {
    return db.transaction('rw', db.exercises, async () => {
      const exercises = await db.exercises.where('exerciseDayId').equals(exerciseDayId).toArray()
      for (const exercise of exercises) {
        await db.exercises.update(exercise.id!, { exerciseDayId: undefined })
      }
      return true
    })
  }

  async getCountByExerciseDayId(exerciseDayId: number): Promise<number> {
    return await db.exercises.where('exerciseDayId').equals(exerciseDayId).count()
  }

  async getPaginated(filters = {}, pagination = { page: 1, pageSize: 20 }) {
    const { page, pageSize } = pagination
    const offset = (page - 1) * pageSize

    try {
      // First, get ALL exercises and populate their exercise templates
      // We need to do this because filtering depends on exerciseTemplate data
      let query = db.exercises.orderBy('id')

      // Apply only the filters that work on the exercises table directly
      query = this.applyDatabaseFilters(query as Dexie.Collection<Exercise, number>, filters)
      const exercises = await query.toArray()

      await this.attachExerciseTemplate(exercises)
      // Now apply filters that depend on exerciseTemplate data
      const filteredExercises = this.applyMemoryFilters(exercises, filters)

      await this.attachExerciseDayAndTrainingPlan(exercises)
      await this.attachProgressTracksWithLatestData(exercises)
      // Sort by exercise template name
      filteredExercises.sort((a, b) => {
        const nameA = a.exerciseTemplate?.name || ''
        const nameB = b.exerciseTemplate?.name || ''
        return nameA.localeCompare(nameB)
      })

      // Apply pagination after filtering and sorting
      const total = filteredExercises.length
      const data = filteredExercises.slice(offset, offset + pageSize)

      return {
        data,
        pagination: {
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize),
          hasNext: page * pageSize < total,
          hasPrev: page > 1,
        },
      }
    } catch (error) {
      console.error('Error in getPaginated:', error)
      throw error
    }
  }

  private applyDatabaseFilters(
    query: Dexie.Collection<Exercise, number>,
    filters: ExerciseFilters,
  ) {
    const { typeFilter } = filters

    // Only apply filters that work on indexed fields in the exercises table
    if (typeFilter && typeFilter !== 'all') {
      if (typeFilter === 'assigned') {
        query = query.filter((exercise) => exercise.exerciseDayId != null)
      } else if (typeFilter === 'unassigned') {
        query = query.filter((exercise) => !exercise.exerciseDayId)
      }
    }

    return query
  }

  private applyMemoryFilters(exercises: Exercise[], filters: ExerciseFilters) {
    const {
      searchQuery,
      equipmentFilters,
      bodyPartFilters,
      targetMuscleFilters,
      secondaryMuscleFilters,
    } = filters

    console.log('Applying memory filters:', filters)
    console.log('Number of exercises before filtering:', exercises.length)

    const filtered = exercises.filter((exercise) => {
      // Debug: Check if exerciseTemplate is populated
      if (!exercise.exerciseTemplate) {
        console.warn('Exercise missing exerciseTemplate:', exercise.id)
        return false
      }

      // Search filter - searches in exercise template name
      if (searchQuery && searchQuery.trim()) {
        const searchLower = searchQuery.toLowerCase().trim()
        const exerciseName = exercise.exerciseTemplate.name.toLowerCase()
        console.log(`Searching "${searchLower}" in "${exerciseName}"`)

        if (!exerciseName.includes(searchLower)) {
          return false
        }
      }

      // Equipment filter
      if (equipmentFilters && equipmentFilters.length > 0) {
        const exerciseEquipments = exercise.exerciseTemplate.equipments || []
        console.log('Exercise equipments:', exerciseEquipments, 'Filter equipments:', equipmentFilters.map(f => f.name))

        if (exerciseEquipments.length === 0) {
          return false
        }

        const hasMatchingEquipment = equipmentFilters.some((filterEquipment) =>
          exerciseEquipments.some((exerciseEquipment) =>
            exerciseEquipment.toLowerCase().includes(filterEquipment.name.toLowerCase()),
          ),
        )

        if (!hasMatchingEquipment) {
          return false
        }
      }

      // Body parts filter
      if (bodyPartFilters && bodyPartFilters.length > 0) {
        const exerciseBodyParts = exercise.exerciseTemplate.bodyParts || []
        console.log('Exercise bodyParts:', exerciseBodyParts, 'Filter bodyParts:', bodyPartFilters.map(f => f.name))

        if (exerciseBodyParts.length === 0) {
          return false
        }

        const hasMatchingBodyPart = bodyPartFilters.some((filterBodyPart) =>
          exerciseBodyParts.some((exerciseBodyPart) =>
            exerciseBodyPart.toLowerCase().includes(filterBodyPart.name.toLowerCase()),
          ),
        )

        if (!hasMatchingBodyPart) {
          return false
        }
      }

      // Target muscles filter
      if (targetMuscleFilters && targetMuscleFilters.length > 0) {
        const exerciseTargetMuscles = exercise.exerciseTemplate.targetMuscles || []
        console.log('Exercise targetMuscles:', exerciseTargetMuscles, 'Filter targetMuscles:', targetMuscleFilters.map(f => f.name))

        if (exerciseTargetMuscles.length === 0) {
          return false
        }

        const hasMatchingTargetMuscle = targetMuscleFilters.some((filterMuscle) =>
          exerciseTargetMuscles.some((exerciseMuscle) =>
            exerciseMuscle.toLowerCase().includes(filterMuscle.name.toLowerCase()),
          ),
        )

        if (!hasMatchingTargetMuscle) {
          return false
        }
      }

      // Secondary muscles filter
      if (secondaryMuscleFilters && secondaryMuscleFilters.length > 0) {
        const exerciseSecondaryMuscles = exercise.exerciseTemplate.secondaryMuscles || []
        console.log('Exercise secondaryMuscles:', exerciseSecondaryMuscles, 'Filter secondaryMuscles:', secondaryMuscleFilters.map(f => f.name))

        if (exerciseSecondaryMuscles.length === 0) {
          return false
        }

        const hasMatchingSecondaryMuscle = secondaryMuscleFilters.some((filterMuscle) =>
          exerciseSecondaryMuscles.some((exerciseMuscle) =>
            exerciseMuscle.toLowerCase().includes(filterMuscle.name.toLowerCase()),
          ),
        )

        if (!hasMatchingSecondaryMuscle) {
          return false
        }
      }

      return true
    })

    console.log('Number of exercises after filtering:', filtered.length)
    return filtered
  }

  async attachExerciseTemplate(exercises: Exercise[] | Exercise): Promise<Exercise[] | Exercise> {
    const exerciseTemplateRepository = new DexieExerciseTemplateRepository()
    if (Array.isArray(exercises)) {
      return Promise.all(
        exercises.map(async (exercise) => {
          exercise.exerciseTemplate = await exerciseTemplateRepository.getById(
            exercise.exerciseTemplateId,
          )
          return exercise
        }),
      )
    } else {
      exercises.exerciseTemplate = await exerciseTemplateRepository.getById(
        exercises.exerciseTemplateId,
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

  async attachProgressTracksWithLatestData(exercises: Exercise[] | Exercise): Promise<Exercise[] | Exercise> {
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
