import { forwardRef, type SelectHTMLAttributes } from 'react'
import clsx from 'clsx'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, id, children, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={id} className="text-xs font-medium uppercase tracking-wide text-diamond-silver/80">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={id}
          className={clsx(
            'rounded-xl border border-diamond-border bg-diamond-surface2 px-4 py-2.5 text-sm text-diamond-white',
            'outline-none transition-colors focus:border-diamond-silver focus:ring-1 focus:ring-diamond-silver/40',
            error && 'border-red-800',
            className,
          )}
          {...props}
        >
          {children}
        </select>
        {error && <span className="text-xs text-red-400">{error}</span>}
      </div>
    )
  },
)
Select.displayName = 'Select'
