// Dexie repository for Exercise
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel.ts'
import { db } from '@/db/dexie'
import type Dexie from 'dexie'
import type { ExerciseFilters } from '@/types/index.ts'
import { logger } from '@/utils/logger'
import Fuse from 'fuse.js'

export class DexieExerciseTemplateRepository {
  async add(item: Partial<ExerciseTemplate>): Promise<string | number | undefined> {
    logger.info(`ExerciseTemplate: Adding new exercise template (name: ${item.name})`)

    // Convert all array fields to plain arrays to avoid Vue proxy issues
    const plainItem: Partial<ExerciseTemplate> = {
      ...item,
      targetMuscles: item.targetMuscles ? [...item.targetMuscles] : [],
      secondaryMuscles: item.secondaryMuscles ? [...item.secondaryMuscles] : [],
      equipments: item.equipments ? [...item.equipments] : [],
      bodyParts: item.bodyParts ? [...item.bodyParts] : [],
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = await (db.transaction as any)('rw', db.exerciseTemplates, async () => {
      return await db.exerciseTemplates.add(plainItem as ExerciseTemplate)
    })

    logger.info(
      `ExerciseTemplate: Exercise template added successfully (templateId: ${result}, name: ${item.name})`,
    )
    return result
  }

  async getById(id: string | number): Promise<ExerciseTemplate | undefined> {
    const numericId = typeof id === 'string' ? parseInt(id) : id
    const result = await db.exerciseTemplates.get(numericId)
    return result
  }

  async getAll(): Promise<ExerciseTemplate[]> {
    return await db.exerciseTemplates.toArray()
  }

  async update(exerciseTemplate: Partial<ExerciseTemplate>): Promise<void> {
    logger.info(
      `ExerciseTemplate: Updating exercise template (templateId: ${exerciseTemplate.id}, name: ${exerciseTemplate.name})`,
    )

    await db.transaction('rw', db.exerciseTemplates, async () => {
      await db.exerciseTemplates.update(exerciseTemplate.id as number, exerciseTemplate)
    })

    logger.info(
      `ExerciseTemplate: Exercise template updated successfully (templateId: ${exerciseTemplate.id})`,
    )
  }

  async delete(id: number): Promise<void> {
    logger.info(`ExerciseTemplate: Deleting exercise template (templateId: ${id})`)

    const linkedExercises = await db.exercises.where('exerciseTemplateId').equals(id).count()
    if (linkedExercises > 0) {
      logger.warn(`ExerciseTemplate: Cannot delete - linked exercises exist (templateId: ${id})`)
      throw new Error('Cannot delete ExerciseTemplate - it is linked to existing Exercises')
    }

    await db.transaction('rw', db.exerciseTemplates, async () => {
      await db.exerciseTemplates.delete(id)
    })

    logger.info(`ExerciseTemplate: Exercise template deleted successfully (templateId: ${id})`)

    await db.transaction('rw', db.exerciseTemplates, async () => {
      await db.exerciseTemplates.delete(id)
    })

    logger.info(`ExerciseTemplate: Exercise template deleted successfully (templateId: ${id})`)
  }
  async getPaginated(filters = {}, pagination = { page: 1, pageSize: 20 }) {
    const { page, pageSize } = pagination
    const offset = (page - 1) * pageSize

    try {
      // Start with filters query
      let query = db.exerciseTemplates.orderBy('name')

      // Apply all filters
      query = await this.applyFilters(query as Dexie.Collection<ExerciseTemplate, number>, filters)

      // Get total count for pagination info
      const total = await query.count()

      // Get paginated data
      const data = await query.offset(offset).limit(pageSize).toArray()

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

  private async applyFilters(
    query: Dexie.Collection<ExerciseTemplate, number>,
    filters: ExerciseFilters,
  ) {
    const {
      searchQuery,
      typeFilter,
      equipmentFilters,
      bodyPartFilters,
      targetMuscleFilters,
      secondaryMuscleFilters,
    } = filters

    // Search filter - hybrid exact + fuzzy search in name and instructions
    if (searchQuery && searchQuery.trim()) {
      const searchTerm = searchQuery.trim().toLowerCase()

      // Get all exercises for search
      const allExercises = await query.toArray()

      // Prepare data with searchable text
      const searchableExercises = allExercises.map((exercise) => {
        // Handle instructions as either string or array
        let exerciseInstructions = ''
        if (exercise.instructions) {
          if (Array.isArray(exercise.instructions)) {
            exerciseInstructions = exercise.instructions.join(' ')
          } else {
            exerciseInstructions = exercise.instructions
          }
        }

        return {
          ...exercise,
          searchableText: `${exercise.name} ${exerciseInstructions}`.trim().toLowerCase(),
        }
      })

      const matchedIds = new Set<number>()

      // First, try exact substring matching for better precision
      const exactMatches = searchableExercises.filter((exercise) => {
        const searchWords = searchTerm.split(/\s+/).filter((word) => word.length > 0)

        // For single word searches, use simple substring matching
        if (searchWords.length === 1) {
          return (
            exercise.name.toLowerCase().includes(searchTerm) ||
            exercise.searchableText.includes(searchTerm)
          )
        }

        // For multi-word searches, all words must be present
        return searchWords.every((word) => exercise.searchableText.includes(word))
      })

      // Add exact matches
      exactMatches.forEach((exercise) => matchedIds.add(exercise.id))

      // If we have few exact matches, also do fuzzy search for additional results
      if (exactMatches.length < 10) {
        const fuseOptions = {
          keys: ['name', 'searchableText'],
          threshold: 0.3, // More strict threshold
          distance: 50, // Shorter distance for more precision
          minMatchCharLength: 2,
          includeScore: true,
          ignoreLocation: true,
        }

        const fuse = new Fuse(searchableExercises, fuseOptions)
        const fuzzyResults = fuse.search(searchTerm)

        // Add fuzzy matches that aren't already in exact matches
        fuzzyResults.forEach((result) => matchedIds.add(result.item.id))
      }

      // Filter the original query to only include matched exercises
      query = query.filter((exercise) => matchedIds.has(exercise.id))
    }

    // Type filter (system vs custom exercises)
    if (typeFilter && typeFilter !== 'all') {
      if (typeFilter === 'system') {
        query = query.filter((exercise) => !exercise.isCustom)
      } else if (typeFilter === 'custom' || typeFilter === 'mine') {
        query = query.filter((exercise) => exercise.isCustom)
      }
    }

    // Equipment filter
    if (equipmentFilters && equipmentFilters.length > 0) {
      query = query.filter((exercise) => {
        if (!exercise.equipments || exercise.equipments.length === 0) {
          return false
        }

        return equipmentFilters.some((filterEquipment) =>
          exercise.equipments?.some((exerciseEquipment) =>
            exerciseEquipment.toLowerCase().includes(filterEquipment.name.toLowerCase()),
          ),
        )
      })
    }

    // Body parts filter
    if (bodyPartFilters && bodyPartFilters.length > 0) {
      query = query.filter((exercise) => {
        if (!exercise.bodyParts || exercise.bodyParts.length === 0) {
          return false
        }

        return bodyPartFilters.some((filterBodyPart) =>
          exercise.bodyParts?.some((exerciseBodyPart) =>
            exerciseBodyPart.toLowerCase().includes(filterBodyPart.name.toLowerCase()),
          ),
        )
      })
    }

    // Target muscles filter
    if (targetMuscleFilters && targetMuscleFilters.length > 0) {
      query = query.filter((exercise) => {
        if (!exercise.targetMuscles || exercise.targetMuscles.length === 0) {
          return false
        }

        return targetMuscleFilters.some((filterMuscle) =>
          exercise.targetMuscles?.some((exerciseMuscle) =>
            exerciseMuscle.toLowerCase().includes(filterMuscle.name.toLowerCase()),
          ),
        )
      })
    }

    // Secondary muscles filter
    if (secondaryMuscleFilters && secondaryMuscleFilters.length > 0) {
      query = query.filter((exercise) => {
        if (!exercise.secondaryMuscles || exercise.secondaryMuscles.length === 0) {
          return false
        }

        return secondaryMuscleFilters.some((filterMuscle) =>
          exercise.secondaryMuscles?.some((exerciseMuscle) =>
            exerciseMuscle.toLowerCase().includes(filterMuscle.name.toLowerCase()),
          ),
        )
      })
    }

    return query
  }
}
