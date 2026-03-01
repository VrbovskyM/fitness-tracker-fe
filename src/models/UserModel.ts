import type { Theme, Units } from '@/types'

export interface IUser {
  id: number
  name?: string
  email?: string
  gifUrl?: string
  theme?: Theme
  units?: Units
}

export class User {
  id: number
  name?: string
  email?: string
  gifUrl?: string
  theme?: Theme
  units?: Units
}
