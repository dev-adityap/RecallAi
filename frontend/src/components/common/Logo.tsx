import { Link } from 'react-router-dom'
import { cx } from '../ui/cn'

interface LogoProps {
  compact?: boolean
  className?: string
}

export function Logo({ compact = false, className }: LogoProps) {
  return (
    <Link
      to="/"
      aria-label="RecallAI home"
      className={cx('group inline-flex items-center gap-2.5', className)}
    >
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink text-white transition-colors group-hover:bg-[#333333]">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <path
            d="M12 3.5l1.8 4.9 5.2.5-3.9 3.4 1.2 5.1-4.6-2.8-4.6 2.8 1.2-5.1L5 8.9l5.2-.5L12 3.5Z"
            fill="currentColor"
          />
        </svg>
      </span>
      {compact ? null : (
        <span className="flex flex-col leading-none">
          <span className="text-sm font-semibold tracking-tight text-ink">
            RecallAI
          </span>
          <span className="mt-1 hidden text-[11px] text-ink/60 sm:block">
            Your documents. One intelligent memory.
          </span>
        </span>
      )}
    </Link>
  )
}