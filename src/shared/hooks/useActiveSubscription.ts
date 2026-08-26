import { useCallback, useEffect, useState } from 'react'
import type { Plan } from '../../domain/entities/Plan'
import { planIncludesVideo } from '../../domain/entities/Plan'
import type { Subscription } from '../../domain/entities/Subscription'
import { planRepository } from '../../infrastructure/repositories/PlanRepository.firebase'
import { subscriptionRepository } from '../../infrastructure/repositories/SubscriptionRepository.firebase'
import { useAuth } from '../../presentation/context/AuthContext'

interface UseActiveSubscriptionResult {
  activeSubscription: Subscription | null
  /** El plan del que viene la suscripción activa (para saber qué videos incluye). */
  activePlan: Plan | null
  isLoading: boolean
  /** Tiene algún plan vigente (sin importar qué videos incluya). */
  hasAccess: boolean
  /** Ese plan vigente incluye este video en particular (ver `Plan.videoIds`). */
  hasAccessToVideo: (videoId: string) => boolean
  refresh: () => Promise<void>
}

/** Encapsula la regla de negocio: solo hay acceso a videos con una suscripción vigente. */
export function useActiveSubscription(): UseActiveSubscriptionResult {
  const { user } = useAuth()
  const [activeSubscription, setActiveSubscription] = useState<Subscription | null>(null)
  const [activePlan, setActivePlan] = useState<Plan | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const refresh = useCallback(async () => {
    if (!user) {
      setActiveSubscription(null)
      setActivePlan(null)
      setIsLoading(false)
      return
    }
    setIsLoading(true)
    const sub = await subscriptionRepository.getActiveByUser(user.id)
    setActiveSubscription(sub)
    setActivePlan(sub ? await planRepository.getById(sub.planId) : null)
    setIsLoading(false)
  }, [user])

  useEffect(() => {
    refresh()
  }, [refresh])

  function hasAccessToVideo(videoId: string): boolean {
    if (!activeSubscription || !activePlan) return false
    return planIncludesVideo(activePlan, videoId)
  }

  return {
    activeSubscription,
    activePlan,
    isLoading,
    hasAccess: !!activeSubscription,
    hasAccessToVideo,
    refresh,
  }
}
