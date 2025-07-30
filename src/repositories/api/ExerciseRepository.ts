// API repository for Exercise
import type { ExerciseDb } from '@/models/ExerciseModel';
import type {IExerciseRepository } from '@/repositories/interfaces/IExerciseRepository';

export class ExerciseRepository implements IExerciseRepository {
    add(item: ExerciseDb): Promise<string | number> {
        throw new Error('Method not implemented.');
    }
    get(id: string | number): Promise<ExerciseDb | undefined> {
        throw new Error('Method not implemented.');
    }
    getAll(): Promise<ExerciseDb[]> {
        throw new Error('Method not implemented.');
    }
    update(id: string | number, item: Partial<ExerciseDb>): Promise<void> {
        throw new Error('Method not implemented.');
    }
    delete(id: string | number): Promise<void> {
        throw new Error('Method not implemented.');
    }
    // Implement API methods here
}
