import type { HTMLAttributes, ReactNode } from 'react'
import { cx } from './cn'

type BadgeVariant = 'default' | 'soft'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  children: ReactNode
}

const variants: Record<BadgeVariant, string> = {
  default: 'bg-white text-ink',
  soft: 'bg-[#f4f4f4] text-ink',
}

export function Badge({ className, variant = 'default', children, ...props }: BadgeProps) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full border border-[rgba(31,31,31,0.08)] px-2.5 py-1 text-xs font-medium',
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  )
}