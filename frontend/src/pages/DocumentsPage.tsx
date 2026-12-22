import { FileText, LayoutGrid, List, Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  DocumentStatusBadge,
  DocumentTypeBadge,
} from '../components/ui/DocumentBadges'
import { cx } from '../components/ui/cn'
import type {
  DocumentFileType,
  DocumentItem,
  DocumentStatus,
} from '../types'

type DocumentFilter = 'all' | DocumentFileType | DocumentStatus

const filters: Array<{ label: string; value: DocumentFilter }> = [
  { label: 'All', value: 'all' },
  { label: 'PDF', value: 'pdf' },
  { label: 'DOCX', value: 'docx' },
  { label: 'TXT', value: 'txt' },
  { label: 'Ready', value: 'ready' },
  { label: 'Processing', value: 'processing' },
  { label: 'Failed', value: 'failed' },
]

function isStatusFilter(filter: DocumentFilter): filter is DocumentStatus {
  return filter === 'ready' || filter === 'processing' || filter === 'failed'
}

function matchesFilter(document: DocumentItem, filter: DocumentFilter) {
  if (filter === 'all') {
    return true
  }

  if (isStatusFilter(filter)) {
    return document.status === filter
  }

  return document.file_type === filter
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function DocumentActions() {
  return (
    <div className="flex flex-wrap items-center gap-1">
      {['Preview', 'Ask AI', 'Delete'].map((action) => (
        <button
          key={action}
          type="button"
          className="rounded-lg px-2 py-1 text-xs font-medium text-ink/60 transition-colors hover:bg-[#f4f4f4] hover:text-ink"
        >
          {action}
        </button>
      ))}
    </div>
  )
}

function DocumentCard({ document }: { document: DocumentItem }) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-black/5 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <DocumentTypeBadge type={document.file_type} />
          <DocumentStatusBadge status={document.status} />
        </div>
      </div>

      <h3 className="mt-4 truncate text-sm font-semibold text-ink">
        {document.filename}
      </h3>
      <p className="mt-1 text-xs text-ink/50">
        {formatFileSize(document.file_size)} · {formatDate(document.uploaded_at)}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-ink/50">
        {document.page_count !== undefined ? (
          <span>{document.page_count} pages</span>
        ) : null}
        {document.chunk_count !== undefined ? (
          <span>{document.chunk_count} chunks</span>
        ) : null}
      </div>

      <div className="mt-auto pt-4">
        <DocumentActions />
      </div>
    </article>
  )
}

function DocumentList({ documents }: { documents: DocumentItem[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-black/5 bg-white">
      <div className="hidden grid-cols-[minmax(0,1fr)_100px_80px_120px_1fr] gap-4 border-b border-black/5 bg-[#f6f7ed] px-5 py-3 text-[10px] font-medium uppercase tracking-wider text-ink/40 md:grid">
        <span>Document</span>
        <span>Type</span>
        <span className="text-right">Pages</span>
        <span>Status</span>
        <span className="text-right">Actions</span>
      </div>

      <div className="divide-y divide-black/5">
        {documents.map((document) => (
          <div
            key={document.id}
            className="grid gap-3 px-5 py-4 md:grid-cols-[minmax(0,1fr)_100px_80px_120px_1fr] md:items-center"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f6f7ed] text-ink/70">
                <FileText className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">
                  {document.filename}
                </p>
                <p className="mt-0.5 text-xs text-ink/50">
                  {formatFileSize(document.file_size)} ·{' '}
                  {formatDate(document.uploaded_at)}
                </p>
              </div>
            </div>

            <div className="md:pt-1">
              <DocumentTypeBadge type={document.file_type} />
            </div>

            <div className="text-xs text-ink/60 md:pt-1 md:text-right">
              {document.page_count !== undefined
                ? `${document.page_count} pages`
                : '—'}
            </div>

            <div className="md:pt-1">
              <DocumentStatusBadge status={document.status} />
            </div>

            <div className="md:pt-1">
              <DocumentActions />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#f4f4f4] px-6 py-16 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-[#f6f7ed] text-ink/60">
        <FileText className="h-7 w-7" />
      </span>
      <h2 className="mt-4 text-lg font-semibold tracking-tight text-ink">
        No documents uploaded yet
      </h2>
      <p className="mt-2 max-w-sm text-sm leading-6 text-ink/60">
        Upload PDF, DOCX, or TXT files to extract, chunk, and index them into
        your knowledge base.
      </p>
      <Link
        to="/upload"
        className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-ink px-4 text-sm font-semibold text-white transition-colors hover:bg-[#333333]"
      >
        Upload document
      </Link>
    </div>
  )
}

export function DocumentsPage() {
  const [documents] = useState<DocumentItem[]>([])
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<DocumentFilter>('all')
  const [view, setView] = useState<'grid' | 'list'>('grid')

  const filteredDocuments = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return documents.filter((document) => {
      const matchesQuery = document.filename
        .toLowerCase()
        .includes(normalizedQuery)

      return matchesQuery && matchesFilter(document, filter)
    })
  }, [documents, query, filter])

  return (
    <div className="bg-canvas">
      <section className="border-b border-black/5 bg-[#f6f7ed]">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                Documents
              </h1>
              <span
                className="mt-2 inline-flex items-center rounded-full border border-[#f4f4f4] bg-white px-2.5 py-1 text-xs text-ink/60"
                aria-label={`${documents.length} documents`}
              >
                {documents.length}
              </span>
            </div>

            <Link
              to="/upload"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-ink px-4 text-sm font-semibold text-white transition-colors hover:bg-[#333333]"
            >
              <Plus className="h-4 w-4" />
              + Upload document
            </Link>
          </div>

          <div className="mt-5 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
                <input
                  type="text"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search by filename..."
                  aria-label="Search documents by filename"
                  className="h-10 w-full rounded-xl border border-[#f4f4f4] bg-white pl-9 pr-3 text-sm text-ink placeholder:text-ink/40 focus:border-ink/30 focus:outline-none focus:ring-2 focus:ring-ink/10"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {filters.map((item) => {
                  const active = filter === item.value

                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setFilter(item.value)}
                      aria-pressed={active}
                      className={cx(
                        'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                        active
                          ? 'border-ink bg-ink text-white'
                          : 'border-[#f4f4f4] bg-white text-ink/60 hover:bg-[#f4f4f4] hover:text-ink',
                      )}
                    >
                      {item.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 self-end xl:self-auto">
              <div className="flex items-center rounded-xl border border-[#f4f4f4] bg-white p-1">
                <button
                  type="button"
                  onClick={() => setView('grid')}
                  aria-label="Grid view"
                  aria-pressed={view === 'grid'}
                  className={cx(
                    'grid h-8 w-8 place-items-center rounded-lg transition-colors',
                    view === 'grid'
                      ? 'bg-[#f4f4f4] text-ink'
                      : 'text-ink/40 hover:text-ink',
                  )}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setView('list')}
                  aria-label="List view"
                  aria-pressed={view === 'list'}
                  className={cx(
                    'grid h-8 w-8 place-items-center rounded-lg transition-colors',
                    view === 'list'
                      ? 'bg-[#f4f4f4] text-ink'
                      : 'text-ink/40 hover:text-ink',
                  )}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {documents.length === 0 ? (
            <EmptyState />
          ) : view === 'grid' ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredDocuments.map((document) => (
                <DocumentCard key={document.id} document={document} />
              ))}
            </div>
          ) : (
            <DocumentList documents={filteredDocuments} />
          )}
        </div>
      </section>
    </div>
  )
}