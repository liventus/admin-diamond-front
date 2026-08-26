import { useEffect, useState, type FormEvent } from 'react'
import toast from 'react-hot-toast'
import { Eye, ShieldCheck, ShieldX, Smartphone } from 'lucide-react'
import { Topbar } from '../../components/Topbar'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { Spinner } from '../../components/ui/Spinner'
import { listUsers } from '../../../infrastructure/repositories/UserDirectory.firebase'
import { planRepository } from '../../../infrastructure/repositories/PlanRepository.firebase'
import { subscriptionRepository } from '../../../infrastructure/repositories/SubscriptionRepository.firebase'
import { paymentSettingsRepository } from '../../../infrastructure/repositories/PaymentSettingsRepository.firebase'
import type { AuthenticatedUser } from '../../../domain/entities/User'
import { canManageUserAccess } from '../../../domain/entities/User'
import type { Plan } from '../../../domain/entities/Plan'
import type { Subscription } from '../../../domain/entities/Subscription'
import type { Payment } from '../../../domain/entities/Payment'
import type { PaymentSettings } from '../../../domain/entities/PaymentSettings'
import { formatCurrency, formatDate } from '../../../shared/utils/format'
import { useAuth } from '../../context/AuthContext'

function isActiveNow(sub: Subscription): boolean {
  return sub.status === 'active' && new Date(sub.expirationDate).getTime() > Date.now()
}

export function AdminUsers() {
  const { user } = useAuth()
  const canManage = !!user && canManageUserAccess(user.role)

  const [users, setUsers] = useState<AuthenticatedUser[]>([])
  const [plans, setPlans] = useState<Plan[]>([])
  const [subsByUser, setSubsByUser] = useState<Record<string, Subscription | undefined>>({})
  const [pendingByUser, setPendingByUser] = useState<Record<string, Payment[]>>({})
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings | null>(null)
  const [yapeNumber, setYapeNumber] = useState('')
  const [yapeName, setYapeName] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [selectedPlan, setSelectedPlan] = useState<Record<string, string>>({})
  const [busyUserId, setBusyUserId] = useState<string | null>(null)
  const [busyPaymentId, setBusyPaymentId] = useState<string | null>(null)
  const [isSavingSettings, setIsSavingSettings] = useState(false)

  function planName(planId: string): string {
    return plans.find((p) => p.id === planId)?.name ?? 'Plan eliminado'
  }

  function load() {
    setIsLoading(true)
    Promise.all([
      listUsers(),
      planRepository.list(),
      subscriptionRepository.listAllWithUsers(),
      subscriptionRepository.listPendingPayments(),
      paymentSettingsRepository.get(),
    ])
      .then(([allUsers, allPlans, allSubs, pendingPayments, settings]) => {
        setPlans(allPlans)
        const byUser: Record<string, Subscription | undefined> = {}
        for (const sub of allSubs) {
          if (!isActiveNow(sub)) continue
          const current = byUser[sub.userId]
          if (!current || sub.expirationDate > current.expirationDate) byUser[sub.userId] = sub
        }
        setSubsByUser(byUser)
        const byPendingUser: Record<string, Payment[]> = {}
        for (const payment of pendingPayments) {
          ;(byPendingUser[payment.userId] ??= []).push(payment)
        }
        setPendingByUser(byPendingUser)
        // Normalmente solo se listan los `consumer`, pero un admin/editor que
        // pruebe el pago desde su propia cuenta también debe verse acá — si
        // no, su solicitud pendiente quedaría guardada pero invisible.
        setUsers(
          allUsers.filter(
            (u) => u.role === 'consumer' || (byPendingUser[u.id]?.length ?? 0) > 0 || !!byUser[u.id],
          ),
        )
        setPaymentSettings(settings)
        setYapeNumber(settings?.yapeNumber ?? '')
        setYapeName(settings?.yapeName ?? '')
        setIsLoading(false)
      })
      .catch((err) => {
        toast.error(err instanceof Error ? err.message : 'No se pudo cargar la lista de clientes.')
        setIsLoading(false)
      })
  }

  useEffect(load, [])

  async function handleSaveSettings(e: FormEvent) {
    e.preventDefault()
    setIsSavingSettings(true)
    try {
      const settings = await paymentSettingsRepository.update({ yapeNumber, yapeName })
      setPaymentSettings(settings)
      toast.success('Datos de Yape actualizados')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo guardar el número de Yape.')
    } finally {
      setIsSavingSettings(false)
    }
  }

  async function handleApprove(payment: Payment) {
    setBusyPaymentId(payment.id)
    try {
      await subscriptionRepository.approvePayment(payment.id)
      toast.success('Pago aprobado, plan activado')
      load()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo aprobar el pago.')
    } finally {
      setBusyPaymentId(null)
    }
  }

  async function handleReject(payment: Payment) {
    if (!confirm('¿Rechazar esta solicitud de pago?')) return
    setBusyPaymentId(payment.id)
    try {
      await subscriptionRepository.rejectPayment(payment.id)
      toast.success('Solicitud rechazada')
      load()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo rechazar la solicitud.')
    } finally {
      setBusyPaymentId(null)
    }
  }

  async function handleGrant(targetUserId: string) {
    const planId = selectedPlan[targetUserId] ?? plans[0]?.id
    if (!planId) return
    setBusyUserId(targetUserId)
    try {
      await subscriptionRepository.grantAccess({ userId: targetUserId, planId })
      toast.success('Acceso otorgado')
      load()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo otorgar el acceso.')
    } finally {
      setBusyUserId(null)
    }
  }

  async function handleRevoke(sub: Subscription) {
    if (!confirm('¿Revocar el acceso vigente de este cliente?')) return
    setBusyUserId(sub.userId)
    try {
      await subscriptionRepository.revokeAccess(sub.id)
      toast.success('Acceso revocado')
      load()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo revocar el acceso.')
    } finally {
      setBusyUserId(null)
    }
  }

  return (
    <div>
      <Topbar title="Clientes" subtitle="Usuarios registrados, su acceso vigente y sus pagos por revisar" />
      <div className="p-4 sm:p-6">
        {!canManage && (
          <div className="diamond-card mb-6 flex items-center gap-2 border-amber-900/60 bg-amber-950/20 p-4 text-sm text-amber-300">
            <Eye className="h-4 w-4" /> Modo solo lectura: solo un administrador puede editar los datos de
            Yape, aprobar pagos u otorgar/revocar el acceso de un cliente.
          </div>
        )}

        <div className="diamond-card mb-6 flex flex-col gap-4 p-6 sm:flex-row sm:items-start">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-diamond-surface2">
            <Smartphone className="h-7 w-7 text-diamond-silver" />
          </div>
          <div className="flex-1">
            <h2 className="mb-1 font-semibold text-diamond-white">Datos de Yape</h2>
            <p className="mb-3 text-sm text-diamond-silver/70">
              El número y el nombre que ve el cliente en el checkout al pagar un plan.
            </p>
            {canManage ? (
              <form onSubmit={handleSaveSettings} className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <Input
                  label="Número de Yape"
                  placeholder="9XXXXXXXX"
                  value={yapeNumber}
                  onChange={(e) => setYapeNumber(e.target.value)}
                  maxLength={9}
                  required
                />
                <Input
                  label="Nombre a mostrar"
                  placeholder="Diamond Fitness"
                  value={yapeName}
                  onChange={(e) => setYapeName(e.target.value)}
                  required
                />
                <Button type="submit" variant="secondary" isLoading={isSavingSettings}>
                  Guardar
                </Button>
              </form>
            ) : (
              <p className="text-sm text-diamond-white">
                {paymentSettings?.yapeNumber ?? 'Sin configurar'} · {paymentSettings?.yapeName ?? ''}
              </p>
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Spinner className="h-6 w-6" />
          </div>
        ) : users.length === 0 ? (
          <p className="text-center text-diamond-silver/60">Todavía no se registró ningún cliente.</p>
        ) : (
          <div className="diamond-card overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-diamond-border text-diamond-silver/60">
                <tr>
                  <th className="p-4">Cliente</th>
                  <th className="p-4">Acceso</th>
                  {canManage && <th className="p-4">Otorgar plan</th>}
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const activeSub = subsByUser[u.id]
                  const isBusy = busyUserId === u.id
                  const pending = pendingByUser[u.id] ?? []
                  return (
                    <tr key={u.id} className="border-b border-diamond-border/60 last:border-0">
                      <td className="p-4 align-top">
                        <p className="font-medium text-diamond-white">{u.name}</p>
                        <p className="text-xs text-diamond-silver/60">{u.email}</p>
                      </td>
                      <td className="p-4 align-top">
                        <div className="flex flex-col gap-2">
                          {activeSub ? (
                            <div className="flex items-center gap-1.5 text-emerald-400">
                              <ShieldCheck className="h-4 w-4" />
                              <span className="text-xs">Vigente hasta {formatDate(activeSub.expirationDate)}</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 text-diamond-silver/60">
                              <ShieldX className="h-4 w-4" />
                              <span className="text-xs">Sin acceso</span>
                            </div>
                          )}
                          {pending.map((payment) => (
                            <div
                              key={payment.id}
                              className="flex flex-col gap-2 rounded-lg border border-amber-900/60 bg-amber-950/20 p-2.5 text-amber-200"
                            >
                              <p className="text-xs">
                                Dice haber pagado <strong>{planName(payment.planId)}</strong> ·{' '}
                                {formatCurrency(payment.amount)}
                              </p>
                              <p className="text-xs text-amber-200/80">
                                Código de operación: <strong>{payment.operationCode}</strong> ·{' '}
                                {formatDate(payment.createdAt)}
                              </p>
                              {canManage && (
                                <div className="flex gap-2">
                                  <Button
                                    variant="secondary"
                                    className="!py-1.5 !px-3 text-xs"
                                    isLoading={busyPaymentId === payment.id}
                                    onClick={() => handleApprove(payment)}
                                  >
                                    Aprobar
                                  </Button>
                                  <Button
                                    variant="danger"
                                    className="!py-1.5 !px-3 text-xs"
                                    isLoading={busyPaymentId === payment.id}
                                    onClick={() => handleReject(payment)}
                                  >
                                    Rechazar
                                  </Button>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </td>
                      {canManage && (
                        <td className="p-4 align-top">
                          <div className="flex items-center gap-2">
                            <Select
                              className="!py-1.5"
                              value={selectedPlan[u.id] ?? plans[0]?.id ?? ''}
                              onChange={(e) => setSelectedPlan({ ...selectedPlan, [u.id]: e.target.value })}
                              disabled={plans.length === 0}
                            >
                              {plans.map((plan) => (
                                <option key={plan.id} value={plan.id}>
                                  {plan.name}
                                </option>
                              ))}
                            </Select>
                            <Button
                              variant="secondary"
                              isLoading={isBusy}
                              disabled={plans.length === 0}
                              onClick={() => handleGrant(u.id)}
                            >
                              Otorgar
                            </Button>
                            {activeSub && (
                              <Button variant="danger" isLoading={isBusy} onClick={() => handleRevoke(activeSub)}>
                                Revocar
                              </Button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
