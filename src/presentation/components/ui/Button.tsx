import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { Loader2 } from 'lucide-react'
import clsx from 'clsx'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  isLoading?: boolean
}

const variantClasses: Record<Variant, string> = {
  // Azul en vez del blanco/plata de diamond-front: es la app de staff.
  primary:
    'bg-diamond-sky text-diamond-bg hover:bg-diamond-skyDark shadow-glow disabled:hover:bg-diamond-sky',
  secondary:
    'bg-diamond-surface2 text-diamond-white border border-diamond-border hover:border-diamond-silver/50',
  ghost: 'bg-transparent text-diamond-white hover:bg-diamond-surface2',
  danger: 'bg-red-950 text-red-300 border border-red-900 hover:bg-red-900/60',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', isLoading, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={clsx(
          'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all',
          'disabled:cursor-not-allowed disabled:opacity-60',
          variantClasses[variant],
          className,
        )}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
        {children}
      </button>
    )
  },
)
Button.displayName = 'Button'
