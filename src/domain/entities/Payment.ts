export type PaymentMethod = 'yape'
export type PaymentStatus = 'pending' | 'approved' | 'rejected'

export interface Payment {
  id: string
  userId: string
  planId: string
  /** Solo existe una vez aprobado el pago (ver SubscriptionRepository.firebase#approvePayment). */
  subscriptionId?: string
  amount: number
  currency: 'PEN'
  method: PaymentMethod
  operationCode: string
  status: PaymentStatus
  createdAt: string
}
