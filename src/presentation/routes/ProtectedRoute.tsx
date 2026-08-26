import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import type { UserRole } from '../../domain/entities/User'
import { useAuth } from '../context/AuthContext'
import { FullPageSpinner } from '../components/ui/Spinner'

const CONSUMER_APP_URL = (import.meta.env.VITE_CONSUMER_APP_URL as string | undefined) ?? '/'

/**
 * `allow` lista los roles que pueden entrar. En la práctica `AuthRepository`
 * ya desloguea a cualquier cuenta que no sea admin/editor antes de que
 * llegue hasta aquí, así que esto es un resguardo adicional: si de todos
 * modos hay un `user` con rol `consumer` (o sin usuario), lo mandamos a la
 * app pública en vez de dejarlo ver nada de este panel.
 */
export function ProtectedRoute({ allow, children }: { allow: UserRole[]; children: ReactNode }) {
  const { user, isLoading } = useAuth()

  if (isLoading) return <FullPageSpinner />
  if (!user) return <Navigate to="/login" replace />
  if (!allow.includes(user.role)) {
    window.location.replace(CONSUMER_APP_URL)
    return null
  }

  return <>{children}</>
}
