import type { InputHTMLAttributes, ReactNode } from 'react'
import { cx } from './cn'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  trailing?: ReactNode
}

export function Input({ className, label, error, id, trailing, ...props }: InputProps) {
  const generatedId = label
    ? `field-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
    : undefined
  const inputId = id ?? generatedId

  return (
    <div className="w-full">
      {label ? (
        <label htmlFor={inputId} className="mb-2 block text-sm font-medium text-ink/70">
          {label}
        </label>
      ) : null}
      <div className="relative">
        <input
          id={inputId}
          className={cx(
            'h-10 w-full rounded-xl border border-[#f4f4f4] bg-white px-3 text-sm text-ink placeholder:text-ink/40 transition-colors focus:border-ink/30 focus:outline-none focus:ring-2 focus:ring-ink/10',
            trailing ? 'pr-12' : '',
            error ? 'border-ink/40 focus:border-ink/40' : '',
            className,
          )}
          aria-invalid={error ? true : undefined}
          aria-describedby={error && inputId ? `${inputId}-error` : undefined}
          {...props}
        />
        {trailing ? (
          <div className="absolute inset-y-0 right-0 flex items-center pr-2">
            {trailing}
          </div>
        ) : null}
      </div>
      {error ? (
        <p id={inputId ? `${inputId}-error` : undefined} className="mt-2 text-sm text-ink/70">
          {error}
        </p>
      ) : null}
    </div>
  )
}