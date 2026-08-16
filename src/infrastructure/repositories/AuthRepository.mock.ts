import type { AuthenticatedUser, User } from '../../domain/entities/User'
import type { IAuthRepository } from '../../domain/repositories/IAuthRepository'
import { delay, readCollection, readValue, removeValue, STORAGE_KEYS, writeValue } from '../storage/localStorageClient'

function toAuthenticatedUser(user: User): AuthenticatedUser {
  const { password: _password, ...rest } = user
  return rest
}

export class AuthRepositoryMock implements IAuthRepository {
  async login(email: string, password: string): Promise<AuthenticatedUser> {
    await delay()
    const users = readCollection<User>(STORAGE_KEYS.users, [])
    const found = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
    )
    if (!found) {
      throw new Error('Credenciales inválidas. Verifica tu correo y contraseña.')
    }
    const session = toAuthenticatedUser(found)
    writeValue(STORAGE_KEYS.session, session)
    return session
  }

  async logout(): Promise<void> {
    await delay(150)
    removeValue(STORAGE_KEYS.session)
  }

  getSession(): AuthenticatedUser | null {
    return readValue<AuthenticatedUser>(STORAGE_KEYS.session)
  }
}

export const authRepository = new AuthRepositoryMock()
