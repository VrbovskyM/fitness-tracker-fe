// Parent repository interface for all models
export type ID = number | string

export interface IBaseRepository<T> {
  add(item: Partial<T>): Promise<ID | undefined>
  get(id: ID): Promise<T | undefined>
  getAll(): Promise<T[]>
  update(item: Partial<T>): Promise<number>
  bulkUpdate(items: Partial<T>[]): Promise<number>
  delete(id: ID): Promise<boolean>
}
