// Parent repository interface for all models
export type ID = number | string

export interface IBaseRepository<T, TInput> {
  add(item: TInput): Promise<ID | undefined>
  get(id: ID): Promise<T | undefined>
  getAll(): Promise<T[]>
  update(id: ID, item: Partial<T>): Promise<number>
  delete(id: ID): Promise<boolean>
}
