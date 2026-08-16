export type PaymentMethod = 'yape'
export type PaymentStatus = 'approved' | 'rejected'

export interface Payment {
  id: string
  userId: string
  planId: string
  subscriptionId: string
  amount: number
  currency: 'PEN'
  method: PaymentMethod
  phoneNumber: string
  operationCode: string
  status: PaymentStatus
  createdAt: string
}
