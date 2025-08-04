// API repository for WorkoutExercise
import type { WorkoutExerciseDb } from '@/models/WorkoutExerciseModel'
import type { IWorkoutExerciseRepository } from '@/repositories/interfaces/IWorkoutExerciseRepository'

export class WorkoutExerciseRepository implements IWorkoutExerciseRepository {
  add(item: WorkoutExerciseDb): Promise<string | number> {
    throw new Error('Method not implemented.')
  }
  get(id: string | number): Promise<WorkoutExerciseDb | undefined> {
    throw new Error('Method not implemented.')
  }
  getAll(): Promise<WorkoutExerciseDb[]> {
    throw new Error('Method not implemented.')
  }
  update(id: string | number, item: Partial<WorkoutExerciseDb>): Promise<void> {
    throw new Error('Method not implemented.')
  }
  delete(id: string | number): Promise<void> {
    throw new Error('Method not implemented.')
  }
  getCountByExerciseDayId(exerciseDayId: number): Promise<number> {
    throw new Error('Method not implemented.')
  }
  // Implement API methods here
}
