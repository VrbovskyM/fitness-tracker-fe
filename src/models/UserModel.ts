import type { Theme, Units } from '@/types'

export interface IUser {
  id: number
  name?: string
  email?: string
  imageSrc?: string
  theme?: Theme
  units?: Units
  announcements?: Record<string, boolean>
}

export class User {
  id: number
  name?: string
  email?: string
  imageSrc?: string
  theme?: Theme
  units?: Units
  announcements?: Record<string, boolean>
}
