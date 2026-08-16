import { useEffect, useState } from 'react'
import { CircleDollarSign, Users, Video, Wallet } from 'lucide-react'
import { Topbar } from '../../components/Topbar'
import { videoRepository } from '../../../infrastructure/repositories/VideoRepository.mock'
import { planRepository } from '../../../infrastructure/repositories/PlanRepository.mock'
import { subscriptionRepository } from '../../../infrastructure/repositories/SubscriptionRepository.mock'
import { readCollection, STORAGE_KEYS } from '../../../infrastructure/storage/localStorageClient'
import type { Payment } from '../../../domain/entities/Payment'
import { formatCurrency } from '../../../shared/utils/format'
import { Spinner } from '../../components/ui/Spinner'

interface Stats {
  totalVideos: number
  totalPlans: number
  activeSubscriptions: number
  revenue: number
}

export function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null)

  useEffect(() => {
    async function load() {
      const [videos, plans, subscriptions] = await Promise.all([
        videoRepository.list(),
        planRepository.list(),
        subscriptionRepository.listAllWithUsers(),
      ])
      const payments = readCollection<Payment>(STORAGE_KEYS.payments, [])
      const now = Date.now()
      const activeSubscriptions = subscriptions.filter(
        (s) => s.status === 'active' && new Date(s.expirationDate).getTime() > now,
      ).length
      const revenue = payments.reduce((sum, p) => sum + p.amount, 0)

      setStats({ totalVideos: videos.length, totalPlans: plans.length, activeSubscriptions, revenue })
    }
    load()
  }, [])

  const cards = stats
    ? [
        { label: 'Videos publicados', value: stats.totalVideos, icon: Video },
        { label: 'Planes activos', value: stats.totalPlans, icon: Wallet },
        { label: 'Clientes con acceso vigente', value: stats.activeSubscriptions, icon: Users },
        { label: 'Ingresos simulados', value: formatCurrency(stats.revenue), icon: CircleDollarSign },
      ]
    : []

  return (
    <div>
      <Topbar title="Panel de administración" subtitle="Resumen general de Diamond Fitness" />
      <div className="p-6">
        {!stats ? (
          <div className="flex justify-center py-20">
            <Spinner className="h-6 w-6" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map(({ label, value, icon: Icon }) => (
              <div key={label} className="diamond-card flex flex-col gap-3 p-5">
                <Icon className="h-6 w-6 text-diamond-silver" />
                <span className="text-2xl font-bold text-diamond-white">{value}</span>
                <span className="text-sm text-diamond-silver/70">{label}</span>
              </div>
            ))}
          </div>
        )}

        <div className="diamond-card mt-6 p-6">
          <h2 className="mb-2 font-semibold text-diamond-white">¿Cómo funciona esta demo?</h2>
          <ul className="list-inside list-disc space-y-1 text-sm text-diamond-silver/70">
            <li>Sube videos indicando el ID de librería y de video de Bunny.net Stream.</li>
            <li>Crea planes definiendo precio y duración en horas, días o semanas.</li>
            <li>Los clientes simulan el pago con Yape y obtienen acceso automático a los videos.</li>
            <li>Todo se guarda en el navegador (localStorage); no hay backend real todavía.</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
