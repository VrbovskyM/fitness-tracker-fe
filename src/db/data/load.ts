/* eslint-disable @typescript-eslint/no-explicit-any */
import { ExerciseTemplate } from '@/models/ExerciseTemplateModel'
import { Muscle } from '@/models/MuscleModel'
import { BodyPart } from '@/models/BodyPartModel'
import { Equipment } from '@/models/EquipmentModel'

// Import your JSON files directly
import bodypartsData from '@/db/data/bodyparts.json'
import musclesData from '@/db/data/muscles.json'
import equipmentsData from '@/db/data/equipments.json'

export class DatabaseSeeder {
  private static cache = new Map<string, unknown>()

  /**
   * Get bodyparts data
   */
  public static loadBodyParts(): BodyPart[] {
    const key = 'bodyparts'
    if (this.cache.has(key)) {
      return this.cache.get(key) as BodyPart[]
    }

    const data = bodypartsData as BodyPart[]
    this.cache.set(key, data)
    return data
  }

  /**
   * Get muscles data
   */
  public static loadMuscles(): Muscle[] {
    const key = 'muscles'
    if (this.cache.has(key)) {
      return this.cache.get(key) as Muscle[]
    }

    const data = musclesData as Muscle[]
    this.cache.set(key, data)
    return data
  }

  /**
   * Get equipments data
   */
  public static loadEquipments(): Equipment[] {
    const key = 'equipments'
    if (this.cache.has(key)) {
      return this.cache.get(key) as Equipment[]
    }

    const data = equipmentsData as Equipment[]
    this.cache.set(key, data)
    return data
  }

  /**
   * Get exercises data
   */
  public static async loadExerciseTemplates(limit: number = 1500): Promise<ExerciseTemplate[]> {
    const key = 'exerciseTemplates'
    if (this.cache.has(key)) {
      return this.cache.get(key) as ExerciseTemplate[]
    }

    const { default: exercisesData } = await import('@/db/data/exercises.json')
    const data = (exercisesData as any[]).map((item) => ({
      ...item,
      isCustom: false,
    })) as ExerciseTemplate[]
    this.cache.set(key, data)
    return data.slice(0, limit)
  }
}
