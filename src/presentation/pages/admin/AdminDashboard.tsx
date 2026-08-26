import { useEffect, useState } from 'react'
import { CircleDollarSign, Users, Video, Wallet } from 'lucide-react'
import { Topbar } from '../../components/Topbar'
import { videoRepository } from '../../../infrastructure/repositories/VideoRepository.firebase'
import { planRepository } from '../../../infrastructure/repositories/PlanRepository.firebase'
import { subscriptionRepository } from '../../../infrastructure/repositories/SubscriptionRepository.firebase'
import { listUsers } from '../../../infrastructure/repositories/UserDirectory.firebase'
import { formatCurrency } from '../../../shared/utils/format'
import { Spinner } from '../../components/ui/Spinner'
import { useAuth } from '../../context/AuthContext'

interface Stats {
  totalVideos: number
  totalPlans: number
  totalClients: number
  activeSubscriptions: number
  revenue: number
}

export function AdminDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState<Stats | null>(null)

  useEffect(() => {
    async function load() {
      const [videos, plans, subscriptions, payments, users] = await Promise.all([
        videoRepository.list(),
        planRepository.list(),
        subscriptionRepository.listAllWithUsers(),
        subscriptionRepository.listAllPayments(),
        listUsers().catch(() => []),
      ])
      const now = Date.now()
      const activeSubscriptions = subscriptions.filter(
        (s) => s.status === 'active' && new Date(s.expirationDate).getTime() > now,
      ).length
      const revenue = payments.filter((p) => p.status === 'approved').reduce((sum, p) => sum + p.amount, 0)
      const totalClients = users.filter((u) => u.role === 'consumer').length

      setStats({ totalVideos: videos.length, totalPlans: plans.length, totalClients, activeSubscriptions, revenue })
    }
    load()
  }, [])

  const cards = stats
    ? [
        { label: 'Videos publicados', value: stats.totalVideos, icon: Video },
        { label: 'Planes activos', value: stats.totalPlans, icon: Wallet },
        { label: 'Clientes registrados', value: stats.totalClients, icon: Users },
        { label: 'Con acceso vigente', value: stats.activeSubscriptions, icon: Users },
        { label: 'Ingresos aprobados', value: formatCurrency(stats.revenue), icon: CircleDollarSign },
      ]
    : []

  return (
    <div>
      <Topbar title="Panel de administración" subtitle="Resumen general de Diamond Fitness" />
      <div className="p-4 sm:p-6">
        {user?.role === 'editor' && (
          <div className="diamond-card mb-6 border-amber-900/60 bg-amber-950/20 p-4 text-sm text-amber-300">
            Estás en modo editor: puedes gestionar videos, pero los planes y el acceso de clientes son
            de solo lectura.
          </div>
        )}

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
            <li>Sube el archivo de cada video directo a Firebase Storage desde el panel.</li>
            <li>Crea planes definiendo precio y duración en horas, días o semanas.</li>
            <li>Los clientes pagan con Yape ingresando su código de operación; el pago queda pendiente.</li>
            <li>Todo vive en Firebase (Firestore + Storage): un admin revisa cada pago pendiente en "Clientes" y lo aprueba para activar el plan.</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
