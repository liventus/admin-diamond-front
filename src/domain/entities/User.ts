export type UserRole = 'admin' | 'consumer'

export interface User {
  id: string
  name: string
  email: string
  password: string
  role: UserRole
  createdAt: string
}

export type AuthenticatedUser = Omit<User, 'password'>
