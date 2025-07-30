// API repository for ExerciseDay
import type { ExerciseDayDb } from '@/models/ExerciseDayModel';
import type { IExerciseDayRepository } from '@/repositories/interfaces/IExerciseDayRepository';

export class ExerciseDayRepository implements IExerciseDayRepository {
    add(item: ExerciseDayDb): Promise<string | number> {
        throw new Error('Method not implemented.');
    }
    get(id: string | number): Promise<ExerciseDayDb | undefined> {
        throw new Error('Method not implemented.');
    }
    getAll(): Promise<ExerciseDayDb[]> {
        throw new Error('Method not implemented.');
    }
    update(id: string | number, item: Partial<ExerciseDayDb>): Promise<void> {
        throw new Error('Method not implemented.');
    }
    delete(id: string | number): Promise<void> {
        throw new Error('Method not implemented.');
    }
  // Implement API methods here
}
