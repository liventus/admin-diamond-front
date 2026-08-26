import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { AuthenticatedUser } from '../../domain/entities/User'
import { authRepository } from '../../infrastructure/repositories/AuthRepository.firebase'
import { ensureSeeded } from '../../infrastructure/mock/seed'

interface AuthContextValue {
  user: AuthenticatedUser | null
  isLoading: boolean
  isAuthenticated: boolean
  loginWithGoogle: () => Promise<AuthenticatedUser>
  loginWithFacebook: () => Promise<AuthenticatedUser>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthenticatedUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    ensureSeeded()
    // Firebase resuelve la sesión de forma asíncrona (persistencia en
    // IndexedDB); `subscribe` avisa tanto del estado inicial como de
    // cualquier login/logout posterior. Si la cuenta no es staff, el
    // repositorio ya la desloguea antes de que llegue aquí.
    const unsubscribe = authRepository.subscribe((sessionUser) => {
      setUser(sessionUser)
      setIsLoading(false)
    })
    return unsubscribe
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: !!user,
      loginWithGoogle: () => authRepository.loginWithGoogle(),
      loginWithFacebook: () => authRepository.loginWithFacebook(),
      logout: () => authRepository.logout(),
    }),
    [user, isLoading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de un <AuthProvider>')
  return ctx
}
