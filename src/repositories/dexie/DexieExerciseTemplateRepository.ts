// Dexie repository for Exercise
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel.ts'
import { db } from '@/db/dexie'

export class DexieExerciseTemplateRepository {
  async add(item: Partial<ExerciseTemplate>): Promise<string | number | undefined> {
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return await (db.transaction as any)(
      'rw',
      db.exerciseTemplates,
      db.exerciseTemplateTargetMuscles,
      db.exerciseTemplateSecondaryMuscles,
      db.exerciseTemplateEquipments,
      db.exerciseTemplateBodyParts,
      async () => {
        // Extract related data
        const { 
          targetMuscles, 
          secondaryMuscles, 
          equipments, 
          bodyParts, 
          ...dbItem 
        } = item as ExerciseTemplate
        
        // Add the exerciseTemplate
        const exerciseTemplateId = await db.exerciseTemplates.add(dbItem)

        if (exerciseTemplateId) {
          const numericId = exerciseTemplateId as number

          // Handle target muscle relationships
          if (targetMuscles && Array.isArray(targetMuscles)) {
            const targetMuscleIds = targetMuscles
              .filter((tm) => tm && tm.id)
              .map((tm) => tm.id)
            
            if (targetMuscleIds.length > 0) {
              const relationships = targetMuscleIds.map((targetMuscleId) => ({
                exerciseTemplateId: numericId,
                targetMuscleId,
              }))
              await db.exerciseTemplateTargetMuscles.bulkAdd(relationships)
            }
          }

          // Handle secondary muscle relationships
          if (secondaryMuscles && Array.isArray(secondaryMuscles)) {
            const secondaryMuscleIds = secondaryMuscles
              .filter((sm) => sm && sm.id)
              .map((sm) => sm.id)
            
            if (secondaryMuscleIds.length > 0) {
              const relationships = secondaryMuscleIds.map((secondaryMuscleId) => ({
                exerciseTemplateId: numericId,
                secondaryMuscleId,
              }))
              await db.exerciseTemplateSecondaryMuscles.bulkAdd(relationships)
            }
          }

          // Handle equipment relationships
          if (equipments && Array.isArray(equipments)) {
            const equipmentIds = equipments
              .filter((eq) => eq && eq.id)
              .map((eq) => eq.id)
            
            if (equipmentIds.length > 0) {
              const relationships = equipmentIds.map((equipmentId) => ({
                exerciseTemplateId: numericId,
                equipmentId,
              }))
              await db.exerciseTemplateEquipments.bulkAdd(relationships)
            }
          }

          // Handle body part relationships
          if (bodyParts && Array.isArray(bodyParts)) {
            const bodyPartIds = bodyParts
              .filter((bp) => bp && bp.id)
              .map((bp) => bp.id)
            
            if (bodyPartIds.length > 0) {
              const relationships = bodyPartIds.map((bodyPartId) => ({
                exerciseTemplateId: numericId,
                bodyPartId,
              }))
              await db.exerciseTemplateBodyParts.bulkAdd(relationships)
            }
          }
        }

        return exerciseTemplateId
      },
    )
  }

async getById(id: string | number): Promise<ExerciseTemplate | undefined> {
    const numericId = typeof id === 'string' ? parseInt(id) : id
    const result = await db.exerciseTemplates.get(numericId)
    if (!result || !result.id) return undefined

    const dependencies = await this.getExerciseTemplateDependencies(result.id)

    return {
      ...result,
      ...dependencies,
    } as ExerciseTemplate
  }

  async getAll(): Promise<ExerciseTemplate[]> {
    const results = await db.exerciseTemplates.toArray()

    const exercisesWithDependencies = await Promise.all(
      results.map(async (exTemplate) => {
        const dependencies = await this.getExerciseTemplateDependencies(exTemplate.id!)
        return {
          ...exTemplate,
          ...dependencies,
        } as ExerciseTemplate
      })
    )

    return exercisesWithDependencies
  }

  private async getExerciseTemplateDependencies(exerciseTemplateId: number) {
    // Get target muscles through junction table
    const exerciseTemplateTargetMuscles = await db.exerciseTemplateTargetMuscles
      .where('exerciseTemplateId')
      .equals(exerciseTemplateId)
      .toArray()

    const targetMuscleIds = exerciseTemplateTargetMuscles.map((etm) => etm.targetMuscleId)
    const targetMuscles = await db.muscles.where('id').anyOf(targetMuscleIds).toArray()

    // Get secondary muscles through junction table
    const exerciseTemplateSecondaryMuscles = await db.exerciseTemplateSecondaryMuscles
      .where('exerciseTemplateId')
      .equals(exerciseTemplateId)
      .toArray()

    const secondaryMuscleIds = exerciseTemplateSecondaryMuscles.map((esm) => esm.secondaryMuscleId)
    const secondaryMuscles = await db.muscles.where('id').anyOf(secondaryMuscleIds).toArray()

    // Get equipment through junction table
    const exerciseTemplateEquipments = await db.exerciseTemplateEquipments
      .where('exerciseTemplateId')
      .equals(exerciseTemplateId)
      .toArray()

    const equipmentIds = exerciseTemplateEquipments.map((ete) => ete.equipmentId)
    const equipments = await db.equipments.where('id').anyOf(equipmentIds).toArray()

    // Get body parts through junction table
    const exerciseTemplateBodyParts = await db.exerciseTemplateBodyParts
      .where('exerciseTemplateId')
      .equals(exerciseTemplateId)
      .toArray()

    const bodyPartIds = exerciseTemplateBodyParts.map((etbp) => etbp.bodyPartId)
    const bodyParts = await db.bodyParts.where('id').anyOf(bodyPartIds).toArray()

    return {
      targetMuscles,
      secondaryMuscles,
      equipments,
      bodyParts,
    }
  }

}
