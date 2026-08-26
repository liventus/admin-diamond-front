import { addDoc, collection, doc, getDoc, getDocs, query, updateDoc, where } from 'firebase/firestore'
import type { Payment } from '../../domain/entities/Payment'
import { planDurationInMs } from '../../domain/entities/Plan'
import type { Subscription } from '../../domain/entities/Subscription'
import type {
  GrantAccessInput,
  ISubscriptionRepository,
  YapePaymentInput,
} from '../../domain/repositories/ISubscriptionRepository'
import { db } from '../firebase/firebaseClient'
import { planRepository } from './PlanRepository.firebase'

function isExpired(subscription: Subscription): boolean {
  return new Date(subscription.expirationDate).getTime() <= Date.now()
}

function toSubscription(id: string, data: Record<string, unknown>): Subscription {
  return {
    id,
    userId: typeof data.userId === 'string' ? data.userId : '',
    planId: typeof data.planId === 'string' ? data.planId : '',
    startDate: typeof data.startDate === 'string' ? data.startDate : new Date().toISOString(),
    expirationDate: typeof data.expirationDate === 'string' ? data.expirationDate : new Date().toISOString(),
    status: data.status === 'expired' || data.status === 'cancelled' ? data.status : 'active',
    createdAt: typeof data.createdAt === 'string' ? data.createdAt : new Date().toISOString(),
  }
}

function toPayment(id: string, data: Record<string, unknown>): Payment {
  return {
    id,
    userId: typeof data.userId === 'string' ? data.userId : '',
    planId: typeof data.planId === 'string' ? data.planId : '',
    subscriptionId: typeof data.subscriptionId === 'string' ? data.subscriptionId : undefined,
    amount: typeof data.amount === 'number' ? data.amount : 0,
    currency: 'PEN',
    method: 'yape',
    operationCode: typeof data.operationCode === 'string' ? data.operationCode : '',
    status: data.status === 'approved' || data.status === 'rejected' ? data.status : 'pending',
    createdAt: typeof data.createdAt === 'string' ? data.createdAt : new Date().toISOString(),
  }
}

/** Fecha desde la que debe correr un nuevo periodo: si ya hay una suscripción vigente, se suma al final de esa. */
async function nextExpirationFor(userId: string, planId: string): Promise<{ subs: Subscription[]; expirationDate: Date }> {
  const plan = await planRepository.getById(planId)
  if (!plan) throw new Error('El plan seleccionado ya no existe.')

  const snap = await getDocs(query(collection(db, 'subscriptions'), where('userId', '==', userId)))
  const subs = snap.docs.map((d) => toSubscription(d.id, d.data()))
  const activeSub = subs
    .filter((s) => s.status === 'active' && !isExpired(s))
    .sort((a, b) => (a.expirationDate > b.expirationDate ? -1 : 1))[0]

  const baseStart = activeSub ? new Date(activeSub.expirationDate) : new Date()
  return { subs, expirationDate: new Date(baseStart.getTime() + planDurationInMs(plan)) }
}

async function createSubscription(userId: string, planId: string): Promise<Subscription> {
  const { expirationDate } = await nextExpirationFor(userId, planId)
  const payload = {
    userId,
    planId,
    startDate: new Date().toISOString(),
    expirationDate: expirationDate.toISOString(),
    status: 'active' as const,
    createdAt: new Date().toISOString(),
  }
  const ref = await addDoc(collection(db, 'subscriptions'), payload)
  return { id: ref.id, ...payload }
}

/**
 * Suscripciones y pagos reales en Firestore (colecciones `subscriptions` y
 * `payments`, ver firestore.rules en la raíz del monorepo). El cliente
 * registra su solicitud de pago como `pending` (ver SubscriptionRepository.firebase
 * en diamond-front); aprobarla o rechazarla, y otorgar/revocar acceso a mano,
 * es exclusivo de este panel.
 */
export class SubscriptionRepositoryFirebase implements ISubscriptionRepository {
  async listByUser(userId: string): Promise<Subscription[]> {
    const snap = await getDocs(query(collection(db, 'subscriptions'), where('userId', '==', userId)))
    return snap.docs
      .map((d) => toSubscription(d.id, d.data()))
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  }

  async getActiveByUser(userId: string): Promise<Subscription | null> {
    const snap = await getDocs(
      query(collection(db, 'subscriptions'), where('userId', '==', userId), where('status', '==', 'active')),
    )
    const candidate = snap.docs
      .map((d) => toSubscription(d.id, d.data()))
      .sort((a, b) => (a.expirationDate > b.expirationDate ? -1 : 1))[0]
    if (!candidate) return null
    if (isExpired(candidate)) return null
    return candidate
  }

  async listAllWithUsers(): Promise<Subscription[]> {
    const snap = await getDocs(collection(db, 'subscriptions'))
    return snap.docs.map((d) => toSubscription(d.id, d.data()))
  }

  /** Solo la usa diamond-front; se implementa acá también porque comparten la misma interfaz. */
  async payWithYape(input: YapePaymentInput): Promise<Payment> {
    const plan = await planRepository.getById(input.planId)
    if (!plan) throw new Error('El plan seleccionado ya no existe.')
    const payload = {
      userId: input.userId,
      planId: plan.id,
      amount: plan.price,
      currency: 'PEN' as const,
      method: 'yape' as const,
      operationCode: input.operationCode.trim(),
      status: 'pending' as const,
      createdAt: new Date().toISOString(),
    }
    const ref = await addDoc(collection(db, 'payments'), payload)
    return { id: ref.id, ...payload }
  }

  async grantAccess(input: GrantAccessInput): Promise<Subscription> {
    return createSubscription(input.userId, input.planId)
  }

  async revokeAccess(subscriptionId: string): Promise<void> {
    await updateDoc(doc(db, 'subscriptions', subscriptionId), { status: 'cancelled' })
  }

  async listPendingPayments(): Promise<Payment[]> {
    const snap = await getDocs(query(collection(db, 'payments'), where('status', '==', 'pending')))
    return snap.docs.map((d) => toPayment(d.id, d.data())).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  }

  async listAllPayments(): Promise<Payment[]> {
    const snap = await getDocs(collection(db, 'payments'))
    return snap.docs.map((d) => toPayment(d.id, d.data()))
  }

  async approvePayment(paymentId: string): Promise<Subscription> {
    const ref = doc(db, 'payments', paymentId)
    const snap = await getDoc(ref)
    if (!snap.exists()) throw new Error('La solicitud de pago ya no existe.')
    const payment = toPayment(snap.id, snap.data())
    if (payment.status !== 'pending') throw new Error('Esta solicitud ya fue revisada.')

    const subscription = await createSubscription(payment.userId, payment.planId)
    await updateDoc(ref, { status: 'approved', subscriptionId: subscription.id })
    return subscription
  }

  async rejectPayment(paymentId: string): Promise<void> {
    const ref = doc(db, 'payments', paymentId)
    const snap = await getDoc(ref)
    if (!snap.exists()) throw new Error('La solicitud de pago ya no existe.')
    if (toPayment(snap.id, snap.data()).status !== 'pending') throw new Error('Esta solicitud ya fue revisada.')
    await updateDoc(ref, { status: 'rejected' })
  }
}

export const subscriptionRepository = new SubscriptionRepositoryFirebase()
