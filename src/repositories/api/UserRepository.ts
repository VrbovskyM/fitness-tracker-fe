// API repository for User
import type { UserDb } from '@/models/UserModel';
import type { IUserRepository } from '@/repositories/interfaces/IUserRepository';

export class UserRepository implements IUserRepository {
    add(item: UserDb): Promise<string | number> {
        throw new Error('Method not implemented.');
    }
    get(id: string | number): Promise<UserDb | undefined> {
        throw new Error('Method not implemented.');
    }
    getAll(): Promise<UserDb[]> {
        throw new Error('Method not implemented.');
    }
    update(id: string | number, item: Partial<UserDb>): Promise<void> {
        throw new Error('Method not implemented.');
    }
    delete(id: string | number): Promise<void> {
        throw new Error('Method not implemented.');
    }
    // Implement API methods here
}
