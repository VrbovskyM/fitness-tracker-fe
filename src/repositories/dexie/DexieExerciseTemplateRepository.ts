// Dexie repository for Exercise
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel.ts'
import { db } from '@/db/dexie'
import type { ExerciseFilters } from '@/types/index.ts'
import { logger } from '@/utils/logger'
import { matchesExerciseFilters, searchExercises } from '@/utils/searchExercises'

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
  async getPaginated(filters: ExerciseFilters = {}, pagination = { page: 1, pageSize: 20 }) {
    const { page, pageSize } = pagination
    const offset = (page - 1) * pageSize

    const searchTerm = filters.searchQuery?.trim()
    const query = searchTerm
      ? db.exerciseTemplates.toCollection()
      : db.exerciseTemplates.orderBy('name')

    if (filters.typeFilter === 'system') query.filter((template) => !template.isCustom)
    if (filters.typeFilter === 'custom' || filters.typeFilter === 'mine') {
      query.filter((template) => template.isCustom)
    }

    if (
      filters.equipmentFilters?.length ||
      filters.bodyPartFilters?.length ||
      filters.targetMuscleFilters?.length ||
      filters.secondaryMuscleFilters?.length
    ) {
      query.filter((template) => matchesExerciseFilters(template, filters))
    }

    let total: number
    let data: ExerciseTemplate[]
    if (searchTerm) {
      const templates = await query.toArray()
      const matches = searchExercises(templates, searchTerm, (template) => template.name)
      total = matches.length
      data = matches.slice(offset, offset + pageSize)
    } else {
      total = await query.count()
      data = await query.offset(offset).limit(pageSize).toArray()
    }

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
  }
}
