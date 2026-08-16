import { Check } from 'lucide-react'
import type { Plan } from '../../domain/entities/Plan'
import { formatPlanDuration } from '../../domain/entities/Plan'
import { formatCurrency } from '../../shared/utils/format'
import { Button } from './ui/Button'

interface PlanCardProps {
  plan: Plan
  highlighted?: boolean
  onSelect?: (plan: Plan) => void
  ctaLabel?: string
}

export function PlanCard({ plan, highlighted, onSelect, ctaLabel = 'Elegir plan' }: PlanCardProps) {
  return (
    <div
      className={`diamond-card relative flex flex-col p-6 ${
        highlighted ? 'border-diamond-white/60 shadow-glow' : ''
      }`}
    >
      {highlighted && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-diamond-white px-3 py-1 text-xs font-semibold text-diamond-bg">
          Más popular
        </span>
      )}
      <h3 className="text-lg font-semibold text-diamond-white">{plan.name}</h3>
      <p className="mt-1 text-sm text-diamond-silver/70">{plan.description}</p>
      <div className="mt-5 flex items-baseline gap-1">
        <span className="text-3xl font-bold diamond-gradient-text">{formatCurrency(plan.price)}</span>
        <span className="text-sm text-diamond-silver/60">/ {formatPlanDuration(plan)}</span>
      </div>
      <ul className="mt-5 flex flex-1 flex-col gap-2">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2 text-sm text-diamond-silver/90">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            {feature}
          </li>
        ))}
      </ul>
      {onSelect && (
        <Button className="mt-6 w-full" onClick={() => onSelect(plan)}>
          {ctaLabel}
        </Button>
      )}
    </div>
  )
}
