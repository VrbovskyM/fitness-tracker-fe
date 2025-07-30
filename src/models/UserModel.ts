export interface User {
  id: number
  name: string
  email: string
  imageUrl?: string
}

export interface UserInput {
  name: string
  email: string
  imageUrl?: string
}
