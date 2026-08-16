import type { AuthenticatedUser } from '../entities/User'

export interface IAuthRepository {
  login(email: string, password: string): Promise<AuthenticatedUser>
  logout(): Promise<void>
  getSession(): AuthenticatedUser | null
}
