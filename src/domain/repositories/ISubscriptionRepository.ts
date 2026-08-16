import type { Payment } from '../entities/Payment'
import type { Subscription } from '../entities/Subscription'

export interface YapePaymentInput {
  userId: string
  planId: string
  phoneNumber: string
  operationCode: string
}

export interface PaymentResult {
  payment: Payment
  subscription: Subscription
}

export interface ISubscriptionRepository {
  listByUser(userId: string): Promise<Subscription[]>
  getActiveByUser(userId: string): Promise<Subscription | null>
  listAllWithUsers(): Promise<Subscription[]>
  payWithYape(input: YapePaymentInput): Promise<PaymentResult>
}
