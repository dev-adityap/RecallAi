import { Loader2 } from 'lucide-react'
import { cx } from '../ui/cn'

interface LoadingSpinnerProps {
  className?: string
  label?: string
}

export function LoadingSpinner({
  className = 'h-4 w-4',
  label = 'Loading',
}: LoadingSpinnerProps) {
  return (
    <Loader2
      role="status"
      aria-label={label}
      className={cx('animate-spin text-ink', className)}
    />
  )
}