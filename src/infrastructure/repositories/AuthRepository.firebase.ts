import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth'
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { canAccessAdmin, type AuthProviderId, type AuthenticatedUser, type UserRole } from '../../domain/entities/User'
import type { IAuthRepository } from '../../domain/repositories/IAuthRepository'
import { auth, db, facebookProvider, googleProvider } from '../firebase/firebaseClient'

const VALID_ROLES: UserRole[] = ['admin', 'editor', 'consumer']

function isUserRole(value: unknown): value is UserRole {
  return typeof value === 'string' && (VALID_ROLES as string[]).includes(value)
}

const NOT_STAFF_MESSAGE =
  'Esta cuenta no tiene acceso al panel de administración. Entra a diamond-front para usarla como usuario normal.'

/**
 * Resuelve el rol de un correo contra `adminAllowlist/{email}`. Cada usuario
 * solo puede leer su propia entrada (ver firestore.rules en la raíz del
 * monorepo): si no existe, es un consumidor normal. Los 3-4 correos de staff
 * se dan de alta a mano desde la consola de Firebase — ver el README.
 */
async function resolveRole(email: string): Promise<UserRole> {
  const snap = await getDoc(doc(db, 'adminAllowlist', email))
  const role = snap.exists() ? snap.data().role : null
  return isUserRole(role) && role !== 'consumer' ? role : 'consumer'
}

function toAuthenticatedUser(uid: string, data: Record<string, unknown>): AuthenticatedUser {
  return {
    id: uid,
    name: typeof data.name === 'string' ? data.name : '',
    email: typeof data.email === 'string' ? data.email : '',
    photoURL: typeof data.photoURL === 'string' ? data.photoURL : null,
    provider: data.provider === 'facebook' ? 'facebook' : 'google',
    role: isUserRole(data.role) ? data.role : 'consumer',
    createdAt: typeof data.createdAt === 'string' ? data.createdAt : new Date().toISOString(),
  }
}

/** Crea o refresca `users/{uid}` (colección compartida con diamond-front), recalculando el rol en cada login. */
async function syncUserDocument(firebaseUser: FirebaseUser, provider: AuthProviderId): Promise<AuthenticatedUser> {
  const email = firebaseUser.email
  if (!email) {
    throw new Error('Tu cuenta no tiene un correo público asociado. Prueba con otro método de acceso.')
  }

  const ref = doc(db, 'users', firebaseUser.uid)
  const existing = await getDoc(ref)
  const role = await resolveRole(email)
  const createdAt = existing.exists() && typeof existing.data().createdAt === 'string'
    ? (existing.data().createdAt as string)
    : new Date().toISOString()

  await setDoc(
    ref,
    {
      name: firebaseUser.displayName ?? email.split('@')[0],
      email,
      photoURL: firebaseUser.photoURL,
      provider,
      role,
      createdAt,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )

  return toAuthenticatedUser(firebaseUser.uid, { name: firebaseUser.displayName, email, photoURL: firebaseUser.photoURL, provider, role, createdAt })
}

/** Traduce los códigos de error más comunes de Firebase Auth a mensajes entendibles. */
function mapAuthError(err: unknown): Error {
  const code = (err as { code?: string })?.code
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return new Error('Cerraste la ventana antes de terminar el inicio de sesión.')
    case 'auth/account-exists-with-different-credential':
      return new Error('Ese correo ya está registrado con otro proveedor (Google/Facebook).')
    case 'auth/popup-blocked':
      return new Error('El navegador bloqueó la ventana emergente. Habilítala e intenta de nuevo.')
    default:
      return err instanceof Error ? err : new Error('No se pudo iniciar sesión. Intenta de nuevo.')
  }
}

export class AuthRepositoryFirebase implements IAuthRepository {
  private cachedUser: AuthenticatedUser | null = null

  private async loginWithPopupProvider(
    provider: Parameters<typeof signInWithPopup>[1],
    providerId: AuthProviderId,
  ): Promise<AuthenticatedUser> {
    try {
      const { user: firebaseUser } = await signInWithPopup(auth, provider)
      const user = await syncUserDocument(firebaseUser, providerId)
      if (!canAccessAdmin(user.role)) {
        // Esta app es solo para staff: a cualquier otra cuenta la echamos
        // de inmediato, aunque su rol ya se haya guardado en Firestore.
        await signOut(auth)
        throw new Error(NOT_STAFF_MESSAGE)
      }
      this.cachedUser = user
      return user
    } catch (err) {
      throw mapAuthError(err)
    }
  }

  loginWithGoogle(): Promise<AuthenticatedUser> {
    return this.loginWithPopupProvider(googleProvider, 'google')
  }

  loginWithFacebook(): Promise<AuthenticatedUser> {
    return this.loginWithPopupProvider(facebookProvider, 'facebook')
  }

  async logout(): Promise<void> {
    await signOut(auth)
    this.cachedUser = null
  }

  getSession(): AuthenticatedUser | null {
    return this.cachedUser
  }

  subscribe(callback: (user: AuthenticatedUser | null) => void): () => void {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        this.cachedUser = null
        callback(null)
        return
      }
      try {
        const snap = await getDoc(doc(db, 'users', firebaseUser.uid))
        const user = snap.exists()
          ? toAuthenticatedUser(firebaseUser.uid, snap.data())
          : await syncUserDocument(firebaseUser, 'google')
        if (!canAccessAdmin(user.role)) {
          // Resguardo por si quedó una sesión vieja de una cuenta que ya no
          // es staff (se le quitó de `adminAllowlist`).
          await signOut(auth)
          this.cachedUser = null
          callback(null)
          return
        }
        this.cachedUser = user
        callback(user)
      } catch (err) {
        console.error('[auth] no se pudo cargar el perfil del usuario', err)
        this.cachedUser = null
        callback(null)
      }
    })
  }
}

export const authRepository = new AuthRepositoryFirebase()
