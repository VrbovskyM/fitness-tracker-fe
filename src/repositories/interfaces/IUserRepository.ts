import type { User } from '@/models/UserModel'
import type { IBaseRepository } from './IBaseRepository'

export interface IUserRepository extends IBaseRepository<User> {}
