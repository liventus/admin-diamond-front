import type { ReactNode } from 'react'
import clsx from 'clsx'

type Tone = 'neutral' | 'success' | 'warning' | 'danger'

const toneClasses: Record<Tone, string> = {
  neutral: 'bg-diamond-surface2 text-diamond-silver border-diamond-border',
  success: 'bg-emerald-950 text-emerald-300 border-emerald-900',
  warning: 'bg-amber-950 text-amber-300 border-amber-900',
  danger: 'bg-red-950 text-red-300 border-red-900',
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: Tone }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium',
        toneClasses[tone],
      )}
    >
      {children}
    </span>
  )
}
