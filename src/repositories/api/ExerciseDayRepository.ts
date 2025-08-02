// API repository for ExerciseDay
import type { ExerciseDay } from '@/models/ExerciseDayModel';
import type { IExerciseDayRepository } from '@/repositories/interfaces/IExerciseDayRepository';

export class ExerciseDayRepository implements IExerciseDayRepository {
    add(item: ExerciseDay): Promise<string | number> {
        throw new Error('Method not implemented.');
    }
    get(id: string | number): Promise<ExerciseDay | undefined> {
        throw new Error('Method not implemented.');
    }
    getAll(): Promise<ExerciseDay[]> {
        throw new Error('Method not implemented.');
    }
    update(id: string | number, item: Partial<ExerciseDay>): Promise<void> {
        throw new Error('Method not implemented.');
    }
    delete(id: string | number): Promise<void> {
        throw new Error('Method not implemented.');
    }
    bulkUpdate(items: Partial<ExerciseDay>[]): Promise<number> {
        throw new Error('Method not implemented.');
    }
    getAllByTrainingPlanId(trainingPlanId: number): Promise<ExerciseDay[]> {
        throw new Error('Method not implemented.');
    }
    getAllByTrainingPlanIdWithExercises(trainingPlanId: number): Promise<ExerciseDay[]> {
        throw new Error('Method not implemented.');
    }
  // Implement API methods here
}
