import { collection, getDocs } from 'firebase/firestore'
import type { AuthenticatedUser, UserRole } from '../../domain/entities/User'
import { db } from '../firebase/firebaseClient'

const VALID_ROLES: UserRole[] = ['admin', 'editor', 'consumer']

function isUserRole(value: unknown): value is UserRole {
  return typeof value === 'string' && (VALID_ROLES as string[]).includes(value)
}

/**
 * Lista los usuarios registrados en Firestore (colección `users`, compartida
 * con diamond-front). Solo admin/editor pueden leer la colección completa —
 * ver firestore.rules en la raíz del monorepo. Usado por la página Clientes.
 */
export async function listUsers(): Promise<AuthenticatedUser[]> {
  const snap = await getDocs(collection(db, 'users'))
  return snap.docs
    .map((d) => {
      const data = d.data()
      return {
        id: d.id,
        name: typeof data.name === 'string' ? data.name : '',
        email: typeof data.email === 'string' ? data.email : '',
        photoURL: typeof data.photoURL === 'string' ? data.photoURL : null,
        provider: data.provider === 'facebook' ? 'facebook' : 'google',
        role: isUserRole(data.role) ? data.role : 'consumer',
        createdAt: typeof data.createdAt === 'string' ? data.createdAt : new Date().toISOString(),
      } satisfies AuthenticatedUser
    })
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
}
