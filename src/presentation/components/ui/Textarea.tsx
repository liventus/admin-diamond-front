import { forwardRef, type TextareaHTMLAttributes } from 'react'
import clsx from 'clsx'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, id, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={id} className="text-xs font-medium uppercase tracking-wide text-diamond-silver/80">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={id}
          className={clsx(
            'rounded-xl border border-diamond-border bg-diamond-surface2 px-4 py-2.5 text-sm text-diamond-white',
            'placeholder:text-diamond-silver/40 outline-none transition-colors resize-none',
            'focus:border-diamond-silver focus:ring-1 focus:ring-diamond-silver/40',
            error && 'border-red-800 focus:border-red-600 focus:ring-red-700/40',
            className,
          )}
          {...props}
        />
        {error && <span className="text-xs text-red-400">{error}</span>}
      </div>
    )
  },
)
Textarea.displayName = 'Textarea'
