import { useEffect, useState } from 'react'
import { Topbar } from '../../components/Topbar'
import { Badge } from '../../components/ui/Badge'
import { Spinner } from '../../components/ui/Spinner'
import { readCollection, STORAGE_KEYS } from '../../../infrastructure/storage/localStorageClient'
import type { User } from '../../../domain/entities/User'
import type { Subscription } from '../../../domain/entities/Subscription'
import type { Plan } from '../../../domain/entities/Plan'
import { formatDate, formatTimeRemaining } from '../../../shared/utils/format'

interface ConsumerRow {
  user: User
  subscription: Subscription | null
  plan: Plan | null
  isActive: boolean
}

export function AdminUsers() {
  const [rows, setRows] = useState<ConsumerRow[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const users = readCollection<User>(STORAGE_KEYS.users, []).filter((u) => u.role === 'consumer')
    const subscriptions = readCollection<Subscription>(STORAGE_KEYS.subscriptions, [])
    const plans = readCollection<Plan>(STORAGE_KEYS.plans, [])

    const nextRows: ConsumerRow[] = users.map((user) => {
      const userSubs = subscriptions
        .filter((s) => s.userId === user.id)
        .sort((a, b) => (a.expirationDate > b.expirationDate ? -1 : 1))
      const latest = userSubs[0] ?? null
      const isActive = !!latest && latest.status === 'active' && new Date(latest.expirationDate).getTime() > Date.now()
      const plan = latest ? plans.find((p) => p.id === latest.planId) ?? null : null
      return { user, subscription: latest, plan, isActive }
    })

    setRows(nextRows)
    setIsLoading(false)
  }, [])

  return (
    <div>
      <Topbar title="Clientes" subtitle="Estado de suscripción de cada consumidor" />
      <div className="p-6">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Spinner className="h-6 w-6" />
          </div>
        ) : (
          <div className="diamond-card overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-diamond-border text-diamond-silver/60">
                <tr>
                  <th className="p-4">Cliente</th>
                  <th className="p-4">Plan actual</th>
                  <th className="p-4">Estado</th>
                  <th className="p-4">Vence</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ user, plan, subscription, isActive }) => (
                  <tr key={user.id} className="border-b border-diamond-border/60 last:border-0">
                    <td className="p-4">
                      <p className="font-medium text-diamond-white">{user.name}</p>
                      <p className="text-xs text-diamond-silver/60">{user.email}</p>
                    </td>
                    <td className="p-4 text-diamond-silver/80">{plan?.name ?? 'Sin plan'}</td>
                    <td className="p-4">
                      <Badge tone={isActive ? 'success' : 'danger'}>
                        {isActive ? 'Activo' : 'Sin acceso'}
                      </Badge>
                    </td>
                    <td className="p-4 text-diamond-silver/70">
                      {subscription
                        ? `${formatDate(subscription.expirationDate)} · ${formatTimeRemaining(subscription.expirationDate)}`
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
