import { AlertCircle, Check, Info } from 'lucide-react'
import type { ReactNode } from 'react'
import { cx } from '../ui/cn'

export type NoticeTone = 'success' | 'error' | 'info'

const tones: Record<NoticeTone, string> = {
  success: 'border-[#f4f4f4] bg-[#f4f4f4] text-ink',
  error: 'border-red-500/20 bg-white text-red-600',
  info: 'border-black/5 bg-[#f6f7ed] text-ink/70',
}

const icons = {
  success: Check,
  error: AlertCircle,
  info: Info,
}

export function Notice({
  tone = 'info',
  children,
  className,
}: {
  tone?: NoticeTone
  children: ReactNode
  className?: string
}) {
  const Icon = icons[tone]

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      aria-live="polite"
      className={cx(
        'flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs leading-5',
        tones[tone],
        className,
      )}
    >
      <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <span>{children}</span>
    </div>
  )
}