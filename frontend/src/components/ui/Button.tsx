import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cx } from './cn'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  children: ReactNode
}

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-ink text-white hover:bg-[#333333] focus-visible:ring-ink/30',
  secondary:
    'border border-[#f4f4f4] bg-transparent text-ink hover:bg-[#f4f4f4] focus-visible:ring-ink/30',
  ghost: 'text-ink/65 hover:bg-[#f4f4f4] hover:text-ink focus-visible:ring-ink/30',
  danger:
    'border-red-500/30 bg-white text-red-600 hover:border-red-500/40 hover:bg-[#f6f7ed] focus-visible:ring-red-500/30',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 rounded-lg px-3 text-xs',
  md: 'h-10 rounded-xl px-4 text-sm',
  lg: 'h-11 rounded-xl px-5 text-base',
}

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex items-center justify-center gap-2 font-semibold transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}