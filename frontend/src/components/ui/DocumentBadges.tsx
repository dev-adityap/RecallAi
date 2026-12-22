import type { DocumentFileType, DocumentStatus } from '../../types'
import { cx } from './cn'

const typeStyles: Record<DocumentFileType, string> = {
  pdf: 'bg-[#f6f7ed] text-ink/70',
  docx: 'bg-white text-ink/60',
  txt: 'bg-[#f4f4f4] text-ink/70',
}

const statusStyles: Record<DocumentStatus, string> = {
  pending: 'border-black/5 bg-white text-ink/50',
  processing: 'border-black/5 bg-[#f6f7ed] text-ink/70',
  ready: 'border-[#f4f4f4] bg-[#f4f4f4] text-ink',
  failed: 'border-black/5 bg-white text-ink/60',
}

export function DocumentTypeBadge({
  type,
  className,
}: {
  type: DocumentFileType
  className?: string
}) {
  return (
    <span
      className={cx(
        'inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
        typeStyles[type],
        className,
      )}
    >
      {type}
    </span>
  )
}

export function DocumentStatusBadge({
  status,
  className,
}: {
  status: DocumentStatus
  className?: string
}) {
  return (
    <span
      className={cx(
        'inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium',
        statusStyles[status],
        className,
      )}
    >
      {status}
    </span>
  )
}