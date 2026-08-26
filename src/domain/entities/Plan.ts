export type PlanDurationType = 'horas' | 'dias' | 'semanas'

export interface Plan {
  id: string
  name: string
  description: string
  price: number
  currency: 'PEN'
  durationType: PlanDurationType
  durationValue: number
  features: string[]
  /** IDs de `Video` incluidos en este plan. Vacío = incluye TODOS los videos. */
  videoIds: string[]
  isActive: boolean
  createdAt: string
}

const MS_PER_HOUR = 60 * 60 * 1000

/** Computes how many milliseconds a plan grants access for. */
export function planDurationInMs(plan: Pick<Plan, 'durationType' | 'durationValue'>): number {
  switch (plan.durationType) {
    case 'horas':
      return plan.durationValue * MS_PER_HOUR
    case 'dias':
      return plan.durationValue * 24 * MS_PER_HOUR
    case 'semanas':
      return plan.durationValue * 7 * 24 * MS_PER_HOUR
  }
}

export function formatPlanDuration(plan: Pick<Plan, 'durationType' | 'durationValue'>): string {
  const unit = plan.durationValue === 1 ? plan.durationType.replace(/s$/, '') : plan.durationType
  return `${plan.durationValue} ${unit}`
}

/** `videoIds` vacío = el plan da acceso a todo el catálogo. */
export function planIncludesVideo(plan: Pick<Plan, 'videoIds'>, videoId: string): boolean {
  return plan.videoIds.length === 0 || plan.videoIds.includes(videoId)
}
