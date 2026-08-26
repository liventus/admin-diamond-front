import type { Payment } from '../entities/Payment'
import type { Subscription } from '../entities/Subscription'

export interface YapePaymentInput {
  userId: string
  planId: string
  operationCode: string
}

export interface GrantAccessInput {
  userId: string
  planId: string
}

export interface ISubscriptionRepository {
  listByUser(userId: string): Promise<Subscription[]>
  getActiveByUser(userId: string): Promise<Subscription | null>
  listAllWithUsers(): Promise<Subscription[]>
  /** Registra la solicitud de pago del cliente como `pending` — no activa el plan todavía. */
  payWithYape(input: YapePaymentInput): Promise<Payment>
  /** Otorga (o extiende) acceso a un cliente sin pago, para uso exclusivo del admin. */
  grantAccess(input: GrantAccessInput): Promise<Subscription>
  /** Revoca el acceso vigente de un cliente, para uso exclusivo del admin. */
  revokeAccess(subscriptionId: string): Promise<void>
  /** Solicitudes de pago aún no revisadas por el admin. */
  listPendingPayments(): Promise<Payment[]>
  /** Todos los pagos (para calcular ingresos, etc. en el dashboard). */
  listAllPayments(): Promise<Payment[]>
  /** Aprueba una solicitud pendiente: crea/extiende la suscripción y marca el pago como `approved`. */
  approvePayment(paymentId: string): Promise<Subscription>
  /** Rechaza una solicitud pendiente: la marca como `rejected`, sin crear suscripción. */
  rejectPayment(paymentId: string): Promise<void>
}
