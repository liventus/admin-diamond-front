import type { AuthenticatedUser } from '../entities/User'

export interface IAuthRepository {
  loginWithGoogle(): Promise<AuthenticatedUser>
  loginWithFacebook(): Promise<AuthenticatedUser>
  logout(): Promise<void>
  /** Última sesión conocida en memoria (sincrónico, útil mientras se resuelve `subscribe`). */
  getSession(): AuthenticatedUser | null
  /** Se suscribe a los cambios de sesión (login/logout en cualquier pestaña). Devuelve un unsubscribe. */
  subscribe(callback: (user: AuthenticatedUser | null) => void): () => void
}
