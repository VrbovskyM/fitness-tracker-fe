// Dexie repository for Exercise
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel.ts'
import type { IExerciseTemplateRepository } from '@/repositories/interfaces/IExerciseTemplateRepository.ts'
import { db } from '@/db/dexie'

export class DexieExerciseTemplateRepository implements IExerciseTemplateRepository {
  async add(item: Partial<ExerciseTemplate>): Promise<string | number | undefined> {
    return await db.transaction(
      'rw',
      db.exerciseTemplates,
      db.exerciseTemplateMuscleGroups,
      async () => {
        // Extract muscle groups and muscleGroupIds
        const { muscleGroups, ...dbItem } = item as ExerciseTemplate
        console.log('Adding exercise template:', dbItem)
        // Add the exerciseTemplate
        const exerciseTemplateId = await db.exerciseTemplates.add(dbItem)

        // Handle muscle group relationships
        let groupIds: number[] = []
        // Extract muscle group IDs
        if (muscleGroups && Array.isArray(muscleGroups)) {
          groupIds = muscleGroups.filter((mg) => mg && mg.id).map((mg) => mg.id)
        }

        // Create relationships if we have muscle group IDs
        if (groupIds.length > 0 && exerciseTemplateId) {
          const relationships = groupIds.map((muscleGroupId) => ({
            exerciseTemplateId: exerciseTemplateId as number,
            muscleGroupId,
          }))
          await db.exerciseTemplateMuscleGroups.bulkAdd(relationships)
        }

        return exerciseTemplateId
      },
    )
  }

  async get(id: string | number): Promise<ExerciseTemplate | undefined> {
    const numericId = typeof id === 'string' ? parseInt(id) : id
    const result = await db.exerciseTemplates.get(numericId)
    if (!result || !result.id) return undefined

    // Get related muscle groups through junction table
    const exerciseTemplateMuscleGroups = await db.exerciseTemplateMuscleGroups
      .where('exerciseTemplateId')
      .equals(result.id)
      .toArray()

    const muscleGroupIds = exerciseTemplateMuscleGroups.map((emg) => emg.muscleGroupId)
    const muscleGroups = await db.muscleGroups.where('id').anyOf(muscleGroupIds).toArray()

    return {
      id: result.id,
      userId: result.userId,
      imageUrl: result.imageUrl,
      name: result.name,
      description: result.description,
      muscleGroups: muscleGroups,
      isCustom: result.isCustom || false,
    } as ExerciseTemplate
  }

  async getAll(): Promise<ExerciseTemplate[]> {
    const results = await db.exerciseTemplates.toArray()
    console.log('Fetched exercise templates:', results)
    // Get all exercise-muscle group relationships
    const exerciseTemplateMuscleGroups = await db.exerciseTemplateMuscleGroups.toArray()
    const allMuscleGroups = await db.muscleGroups.toArray()

    // Create a map for quick lookup
    const muscleGroupMap = new Map(allMuscleGroups.map((mg) => [mg.id, mg]))
    const exerciseMuscleGroupMap = new Map<number, number[]>()

    // Group muscle group IDs by exercise ID
    exerciseTemplateMuscleGroups.forEach((emg) => {
      if (!exerciseMuscleGroupMap.has(emg.exerciseTemplateId)) {
        exerciseMuscleGroupMap.set(emg.exerciseTemplateId, [])
      }
      exerciseMuscleGroupMap.get(emg.exerciseTemplateId)!.push(emg.muscleGroupId)
    })

    return results
      .filter((item) => item.id)
      .map((item) => {
        const muscleGroupIds = exerciseMuscleGroupMap.get(item.id!) || []
        const muscleGroups = muscleGroupIds
          .map((id) => muscleGroupMap.get(id))
          .filter((mg) => mg !== undefined)

        return {
          id: item.id!,
          userId: item.userId,
          imageUrl: item.imageUrl,
          name: item.name,
          description: item.description,
          muscleGroups: muscleGroups,
          isCustom: item.isCustom || false,
        }
      }) as ExerciseTemplate[]
  }

  async update(item: Partial<ExerciseTemplate>): Promise<number> {
    return await db.transaction(
      'rw',
      db.exerciseTemplates,
      db.exerciseTemplateMuscleGroups,
      async () => {
        if (!item.id) throw new Error('Item id is required for update')
        const numericId = typeof item.id === 'string' ? parseInt(item.id as string) : item.id

        // Extract muscle groups and muscleGroupIds
        const { muscleGroups, muscleGroupIds, ...dbItem } = item as any

        // Update the exercise
        const updateCount = await db.exerciseTemplates.update(numericId, dbItem)

        // Handle muscle group relationships if provided
        let groupIds: number[] = []

        // If muscleGroupIds is provided, use that
        if (muscleGroupIds && Array.isArray(muscleGroupIds)) {
          groupIds = muscleGroupIds
        }
        // Otherwise, if muscleGroups is provided, extract IDs
        else if (muscleGroups && Array.isArray(muscleGroups)) {
          groupIds = muscleGroups.filter((mg) => mg && mg.id).map((mg) => mg.id)
        }

        // Update muscle group relationships if provided
        if (groupIds.length >= 0) {
          // >= 0 to allow clearing relationships
          // Delete existing relationships
          await db.exerciseTemplateMuscleGroups.where('exerciseId').equals(numericId).delete()

          // Add new relationships
          if (groupIds.length > 0) {
            const relationships = groupIds.map((muscleGroupId) => ({
              exerciseTemplateId: numericId,
              muscleGroupId,
            }))
            await db.exerciseTemplateMuscleGroups.bulkAdd(relationships)
          }
        }

        return updateCount
      },
    )
  }

  async bulkUpdate(items: Partial<ExerciseTemplate>[]): Promise<number> {
    return await db.transaction(
      'rw',
      db.exerciseTemplates,
      db.exerciseTemplateMuscleGroups,
      async () => {
        let updateCount = 0
        for (const item of items) {
          const result = await this.update(item)
          updateCount += result
        }
        return updateCount
      },
    )
  }

  async delete(id: string | number): Promise<boolean> {
    return await db.transaction(
      'rw',
      db.exerciseTemplates,
      db.exerciseTemplateMuscleGroups,
      async () => {
        const numericId = typeof id === 'string' ? parseInt(id) : id
        const exists = await db.exerciseTemplates.get(numericId)
        if (!exists) return false

        // Delete related muscle group relationships first
        await db.exerciseTemplateMuscleGroups.where('exerciseId').equals(numericId).delete()

        // Delete the exercise
        await db.exerciseTemplates.delete(numericId)
        return true
      },
    )
  }

  // Temporary method to add sample exercise templates and muscle groups
  async bulkAddTempData(): Promise<void> {
    // Check if data already exists in the database
    const existingExercises = await db.exerciseTemplates.toArray()
    const existingMuscleGroups = await db.muscleGroups.toArray()

    if (existingExercises.length > 0 && existingMuscleGroups.length > 0) {
      console.log(
        'ExerciseTemplate templates and muscle groups already exist in database, skipping bulk add',
      )
      return
    }

    // Add muscle groups first if they don't exist
    if (existingMuscleGroups.length === 0) {
      const tempMuscleGroups = [
        { name: 'Chest' },
        { name: 'Back' },
        { name: 'Shoulders' },
        { name: 'Biceps' },
        { name: 'Triceps' },
        { name: 'Forearms' },
        { name: 'Abs' },
        { name: 'Quadriceps' },
        { name: 'Hamstrings' },
        { name: 'Calves' },
        { name: 'Glutes' },
        { name: 'Traps' },
        { name: 'Lats' },
        { name: 'Lower Back' },
        { name: 'Obliques' },
      ]

      await db.muscleGroups.bulkAdd(tempMuscleGroups)
      console.log(`Added ${tempMuscleGroups.length} muscle groups to database`)
    }

    // Add exercises if they don't exist
    if (existingExercises.length === 0) {
      const tempExercises = [
        {
          name: 'Bench Press',
          description:
            'Classic chest exercise performed lying on a bench, pressing weight from chest level.',
          imageUrl:
            'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop',
        },
        {
          name: 'Squat',
          description:
            'Fundamental lower body exercise targeting quadriceps, glutes, and hamstrings.',
          imageUrl:
            'https://images.unsplash.com/photo-1566241134968-1f9e71fc6dc3?w=400&h=300&fit=crop',
        },
        {
          name: 'Deadlift',
          description: 'Full-body compound movement lifting weight from floor to hip level.',
          imageUrl:
            'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&h=300&fit=crop',
        },
        {
          name: 'Pull-ups',
          description: 'Upper body exercise pulling your body weight up to a bar.',
          imageUrl:
            'https://images.unsplash.com/photo-1598266663439-2056d7b81a1b?w=400&h=300&fit=crop',
        },
        {
          name: 'Overhead Press',
          description: 'Standing shoulder exercise pressing weight overhead from shoulder level.',
          imageUrl:
            'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=400&h=300&fit=crop',
        },
        {
          name: 'Barbell Row',
          description: 'Back exercise rowing weight from arms extended to chest level.',
          imageUrl:
            'https://images.unsplash.com/photo-1599058917727-1523b5ad63ee?w=400&h=300&fit=crop',
        },
        {
          name: 'Dumbbell Curls',
          description:
            'Bicep isolation exercise curling dumbbells from extended to flexed position.',
          imageUrl:
            'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=400&h=300&fit=crop',
        },
        {
          name: 'Tricep Dips',
          description:
            'Tricep exercise lowering and raising body weight using parallel bars or bench.',
          imageUrl:
            'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop',
        },
        {
          name: 'Lunges',
          description: 'Single-leg exercise stepping forward and lowering back knee toward ground.',
          imageUrl:
            'https://images.unsplash.com/photo-1566241134968-1f9e71fc6dc3?w=400&h=300&fit=crop',
        },
        {
          name: 'Plank',
          description: 'Core stability exercise holding body in straight line from head to heels.',
          imageUrl:
            'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400&h=300&fit=crop',
        },
      ]

      // Add exercises and get their IDs
      const exerciseIds = (await db.exerciseTemplates.bulkAdd(tempExercises, {
        allKeys: true,
      })) as number[]
      console.log(`Added ${tempExercises.length} temporary exercise templates to database`)

      // Create exercise-muscle group relationships
      const exerciseTemplateMuscleGroups = [
        // Bench Press -> Chest, Triceps, Shoulders
        { exerciseTemplateId: exerciseIds[0], muscleGroupId: 1 }, // Chest
        { exerciseTemplateId: exerciseIds[0], muscleGroupId: 5 }, // Triceps
        { exerciseTemplateId: exerciseIds[0], muscleGroupId: 3 }, // Shoulders

        // Squat -> Quadriceps, Glutes, Hamstrings
        { exerciseTemplateId: exerciseIds[1], muscleGroupId: 8 }, // Quadriceps
        { exerciseTemplateId: exerciseIds[1], muscleGroupId: 11 }, // Glutes
        { exerciseTemplateId: exerciseIds[1], muscleGroupId: 9 }, // Hamstrings

        // Deadlift -> Back, Hamstrings, Glutes, Traps
        { exerciseTemplateId: exerciseIds[2], muscleGroupId: 2 }, // Back
        { exerciseTemplateId: exerciseIds[2], muscleGroupId: 9 }, // Hamstrings
        { exerciseTemplateId: exerciseIds[2], muscleGroupId: 11 }, // Glutes
        { exerciseTemplateId: exerciseIds[2], muscleGroupId: 12 }, // Traps

        // Pull-ups -> Back, Lats, Biceps
        { exerciseTemplateId: exerciseIds[3], muscleGroupId: 2 }, // Back
        { exerciseTemplateId: exerciseIds[3], muscleGroupId: 13 }, // Lats
        { exerciseTemplateId: exerciseIds[3], muscleGroupId: 4 }, // Biceps

        // Overhead Press -> Shoulders, Triceps
        { exerciseTemplateId: exerciseIds[4], muscleGroupId: 3 }, // Shoulders
        { exerciseTemplateId: exerciseIds[4], muscleGroupId: 5 }, // Triceps

        // Barbell Row -> Back, Lats, Biceps
        { exerciseTemplateId: exerciseIds[5], muscleGroupId: 2 }, // Back
        { exerciseTemplateId: exerciseIds[5], muscleGroupId: 13 }, // Lats
        { exerciseTemplateId: exerciseIds[5], muscleGroupId: 4 }, // Biceps

        // Dumbbell Curls -> Biceps, Forearms
        { exerciseTemplateId: exerciseIds[6], muscleGroupId: 4 }, // Biceps
        { exerciseTemplateId: exerciseIds[6], muscleGroupId: 6 }, // Forearms

        // Tricep Dips -> Triceps, Chest, Shoulders
        { exerciseTemplateId: exerciseIds[7], muscleGroupId: 5 }, // Triceps
        { exerciseTemplateId: exerciseIds[7], muscleGroupId: 1 }, // Chest
        { exerciseTemplateId: exerciseIds[7], muscleGroupId: 3 }, // Shoulders

        // Lunges -> Quadriceps, Glutes, Hamstrings
        { exerciseTemplateId: exerciseIds[8], muscleGroupId: 8 }, // Quadriceps
        { exerciseTemplateId: exerciseIds[8], muscleGroupId: 11 }, // Glutes
        { exerciseTemplateId: exerciseIds[8], muscleGroupId: 9 }, // Hamstrings

        // Plank -> Abs, Obliques
        { exerciseTemplateId: exerciseIds[9], muscleGroupId: 7 }, // Abs
        { exerciseTemplateId: exerciseIds[9], muscleGroupId: 15 }, // Obliques
      ]

      await db.exerciseTemplateMuscleGroups.bulkAdd(exerciseTemplateMuscleGroups)
      console.log(
        `Added ${exerciseTemplateMuscleGroups.length} exercise-muscle group relationships`,
      )
    }
  }

  // Implement methods using Dexie here
}
