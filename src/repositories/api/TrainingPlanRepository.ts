// API repository for TrainingPlan
import type { TrainingPlanDb } from '@/models/TrainingPlanModel';
import type {ITrainingPlanRepository } from '@/repositories/interfaces/ITrainingPlanRepository';

export class TrainingPlanRepository implements ITrainingPlanRepository {
    add(item: TrainingPlanDb): Promise<string | number> {
        throw new Error('Method not implemented.');
    }
    get(id: string | number): Promise<TrainingPlanDb | undefined> {
        throw new Error('Method not implemented.');
    }
    getAll(): Promise<TrainingPlanDb[]> {
        throw new Error('Method not implemented.');
    }
    update(id: string | number, item: Partial<TrainingPlanDb>): Promise<void> {
        throw new Error('Method not implemented.');
    }
    delete(id: string | number): Promise<void> {
        throw new Error('Method not implemented.');
    }
  // Implement API methods here
}
