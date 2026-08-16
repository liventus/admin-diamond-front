import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { AuthenticatedUser } from '../../domain/entities/User'
import { authRepository } from '../../infrastructure/repositories/AuthRepository.mock'
import { ensureSeeded } from '../../infrastructure/mock/seed'

interface AuthContextValue {
  user: AuthenticatedUser | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<AuthenticatedUser>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthenticatedUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    ensureSeeded()
    setUser(authRepository.getSession())
    setIsLoading(false)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: !!user,
      login: async (email: string, password: string) => {
        const loggedUser = await authRepository.login(email, password)
        setUser(loggedUser)
        return loggedUser
      },
      logout: async () => {
        await authRepository.logout()
        setUser(null)
      },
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
