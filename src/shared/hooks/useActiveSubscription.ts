import { useCallback, useEffect, useState } from 'react'
import type { Subscription } from '../../domain/entities/Subscription'
import { subscriptionRepository } from '../../infrastructure/repositories/SubscriptionRepository.mock'
import { useAuth } from '../../presentation/context/AuthContext'

interface UseActiveSubscriptionResult {
  activeSubscription: Subscription | null
  isLoading: boolean
  hasAccess: boolean
  refresh: () => Promise<void>
}

/** Encapsula la regla de negocio: solo hay acceso a videos con una suscripción vigente. */
export function useActiveSubscription(): UseActiveSubscriptionResult {
  const { user } = useAuth()
  const [activeSubscription, setActiveSubscription] = useState<Subscription | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const refresh = useCallback(async () => {
    if (!user) {
      setActiveSubscription(null)
      setIsLoading(false)
      return
    }
    setIsLoading(true)
    const sub = await subscriptionRepository.getActiveByUser(user.id)
    setActiveSubscription(sub)
    setIsLoading(false)
  }, [user])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { activeSubscription, isLoading, hasAccess: !!activeSubscription, refresh }
}
