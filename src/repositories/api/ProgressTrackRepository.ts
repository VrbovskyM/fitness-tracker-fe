// API repository for ProgressTrack
import type { ProgressTrackDb } from '@/models/ProgressTrackModel';
import type {IProgressTrackRepository } from '@/repositories/interfaces/IProgressTrackRepository';

export class ProgressTrackRepository implements IProgressTrackRepository {
    add(item: ProgressTrackDb): Promise<string | number> {
        throw new Error('Method not implemented.');
    }
    get(id: string | number): Promise<ProgressTrackDb | undefined> {
        throw new Error('Method not implemented.');
    }
    getAll(): Promise<ProgressTrackDb[]> {
        throw new Error('Method not implemented.');
    }
    update(id: string | number, item: Partial<ProgressTrackDb>): Promise<void> {
        throw new Error('Method not implemented.');
    }
    delete(id: string | number): Promise<void> {
        throw new Error('Method not implemented.');
    }
  // Implement API methods here
}
