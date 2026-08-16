import type { Payment } from '../../domain/entities/Payment'
import { planDurationInMs } from '../../domain/entities/Plan'
import type { Plan } from '../../domain/entities/Plan'
import type { Subscription } from '../../domain/entities/Subscription'
import type {
  ISubscriptionRepository,
  PaymentResult,
  YapePaymentInput,
} from '../../domain/repositories/ISubscriptionRepository'
import { delay, generateId, readCollection, STORAGE_KEYS, writeCollection } from '../storage/localStorageClient'

function isExpired(subscription: Subscription): boolean {
  return new Date(subscription.expirationDate).getTime() <= Date.now()
}

export class SubscriptionRepositoryMock implements ISubscriptionRepository {
  async listByUser(userId: string): Promise<Subscription[]> {
    await delay(200)
    const subs = readCollection<Subscription>(STORAGE_KEYS.subscriptions, [])
    return subs
      .filter((s) => s.userId === userId)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  }

  async getActiveByUser(userId: string): Promise<Subscription | null> {
    await delay(150)
    const subs = readCollection<Subscription>(STORAGE_KEYS.subscriptions, [])
    const candidate = subs
      .filter((s) => s.userId === userId && s.status === 'active')
      .sort((a, b) => (a.expirationDate > b.expirationDate ? -1 : 1))[0]
    if (!candidate) return null
    if (isExpired(candidate)) return null
    return candidate
  }

  async listAllWithUsers(): Promise<Subscription[]> {
    await delay(200)
    return readCollection<Subscription>(STORAGE_KEYS.subscriptions, [])
  }

  async payWithYape(input: YapePaymentInput): Promise<PaymentResult> {
    await delay(900) // simula el tiempo de confirmación de Yape

    const phoneDigits = input.phoneNumber.replace(/\s+/g, '')
    if (!/^9\d{8}$/.test(phoneDigits)) {
      throw new Error('Ingresa un número de Yape válido (9 dígitos, empieza con 9).')
    }
    if (!/^\d{6}$/.test(input.operationCode.trim())) {
      throw new Error('El código de operación debe tener 6 dígitos.')
    }

    const plans = readCollection<Plan>(STORAGE_KEYS.plans, [])
    const plan = plans.find((p) => p.id === input.planId)
    if (!plan) throw new Error('El plan seleccionado ya no existe.')

    const subs = readCollection<Subscription>(STORAGE_KEYS.subscriptions, [])
    const activeSub = subs
      .filter((s) => s.userId === input.userId && s.status === 'active' && !isExpired(s))
      .sort((a, b) => (a.expirationDate > b.expirationDate ? -1 : 1))[0]

    // Si ya tiene una suscripción activa, el nuevo plan se suma al final (no se pierde tiempo).
    const baseStart = activeSub ? new Date(activeSub.expirationDate) : new Date()
    const expirationDate = new Date(baseStart.getTime() + planDurationInMs(plan))

    const subscription: Subscription = {
      id: generateId('sub'),
      userId: input.userId,
      planId: plan.id,
      startDate: new Date().toISOString(),
      expirationDate: expirationDate.toISOString(),
      status: 'active',
      createdAt: new Date().toISOString(),
    }
    writeCollection(STORAGE_KEYS.subscriptions, [...subs, subscription])

    const payments = readCollection<Payment>(STORAGE_KEYS.payments, [])
    const payment: Payment = {
      id: generateId('pay'),
      userId: input.userId,
      planId: plan.id,
      subscriptionId: subscription.id,
      amount: plan.price,
      currency: 'PEN',
      method: 'yape',
      phoneNumber: phoneDigits,
      operationCode: input.operationCode.trim(),
      status: 'approved',
      createdAt: new Date().toISOString(),
    }
    writeCollection(STORAGE_KEYS.payments, [...payments, payment])

    return { payment, subscription }
  }
}

export const subscriptionRepository = new SubscriptionRepositoryMock()
