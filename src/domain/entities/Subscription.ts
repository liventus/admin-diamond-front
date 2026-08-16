export type SubscriptionStatus = 'active' | 'expired' | 'cancelled'

export interface Subscription {
  id: string
  userId: string
  planId: string
  startDate: string
  expirationDate: string
  status: SubscriptionStatus
  createdAt: string
}
