import type { User, UserInput } from '@/models/UserModel'
import type { IBaseRepository } from './IBaseRepository'

export interface IUserRepository extends IBaseRepository<User, UserInput> {}
