// API repository for MuscleGroup
import type { MuscleGroupDb } from '@/models/MuscleGroupModel';
import type {IMuscleGroupRepository } from '@/repositories/interfaces/IMuscleGroupRepository';

export class MuscleGroupRepository implements IMuscleGroupRepository {
    add(item: MuscleGroupDb): Promise<string | number> {
        throw new Error('Method not implemented.');
    }
    get(id: string | number): Promise<MuscleGroupDb | undefined> {
        throw new Error('Method not implemented.');
    }
    getAll(): Promise<MuscleGroupDb[]> {
        throw new Error('Method not implemented.');
    }
    update(id: string | number, item: Partial<MuscleGroupDb>): Promise<void> {
        throw new Error('Method not implemented.');
    }
    delete(id: string | number): Promise<void> {
        throw new Error('Method not implemented.');
    }
    // Implement API methods here
}
