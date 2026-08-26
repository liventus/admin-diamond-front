/**
 * Roles de la plataforma (compartidos con diamond-front, la app pública):
 * - `admin`: control total. Único que puede editar/crear planes y otorgar o
 *   revocar el acceso (suscripción) de un cliente.
 * - `editor`: "admin de contenido". Entra a este mismo panel pero en modo
 *   solo lectura, salvo por los videos: puede subir/editar/eliminar videos.
 *   No puede tocar planes ni accesos de usuarios.
 * - `consumer`: usuario final. No tiene nada que hacer en esta app — si
 *   inicia sesión aquí, se le rechaza y se le manda a diamond-front.
 *
 * `admin` y `editor` están limitados a un puñado de correos dados de alta a
 * mano en Firestore (`adminAllowlist`) — ver `firestore.rules` (en la raíz
 * del monorepo) y el README.
 */
export type UserRole = 'admin' | 'editor' | 'consumer'

export type AuthProviderId = 'google' | 'facebook'

export interface AuthenticatedUser {
  id: string
  name: string
  email: string
  photoURL: string | null
  provider: AuthProviderId
  role: UserRole
  createdAt: string
}

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrador',
  editor: 'Editor de contenido',
  consumer: 'Usuario',
}

/** Admin y editor comparten este panel; un consumer nunca entra aquí. */
export function canAccessAdmin(role: UserRole): boolean {
  return role === 'admin' || role === 'editor'
}

/** Solo el admin completo crea/edita/activa planes. */
export function canManagePlans(role: UserRole): boolean {
  return role === 'admin'
}

/** Solo el admin completo otorga, extiende o revoca el acceso de un cliente. */
export function canManageUserAccess(role: UserRole): boolean {
  return role === 'admin'
}

/** Admin y editor pueden subir, editar y eliminar videos. */
export function canUploadVideos(role: UserRole): boolean {
  return role === 'admin' || role === 'editor'
}
