import { FileText, LayoutGrid, List, Plus, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { LoadingSpinner } from '../components/common/LoadingSpinner'
import {
  DocumentStatusBadge,
  DocumentTypeBadge,
} from '../components/ui/DocumentBadges'
import { cx } from '../components/ui/cn'
import { DOCUMENTS_CHANGED_EVENT } from '../hooks/useDocumentCounts'
import {
  deleteDocument,
  listDocuments,
  type DocumentListParams,
} from '../services/documentService'
import { getApiErrorMessage } from '../utils/error'
import { formatDate, formatFileSize } from '../utils/format'
import type {
  DocumentItem,
  DocumentStatus,
  DocumentFileType,
} from '../types'

type FileTypeFilter = 'all' | DocumentFileType
type StatusFilter = 'all' | DocumentStatus

const fileTypeFilters: Array<{ label: string; value: FileTypeFilter }> = [
  { label: 'All', value: 'all' },
  { label: 'PDF', value: 'pdf' },
  { label: 'DOCX', value: 'docx' },
  { label: 'TXT', value: 'txt' },
]

const statusFilters: Array<{ label: string; value: StatusFilter }> = [
  { label: 'All', value: 'all' },
  { label: 'Ready', value: 'ready' },
  { label: 'Processing', value: 'processing' },
  { label: 'Failed', value: 'failed' },
]

function DocumentActions({
  document,
  onDelete,
  deleting,
}: {
  document: DocumentItem
  onDelete: (document: DocumentItem) => void
  deleting: boolean
}) {
  return (
    <div className="flex flex-wrap items-center gap-1">
      <Link
        to={`/documents/${document.id}`}
        className="rounded-lg px-2 py-1 text-xs font-medium text-ink/70 transition-colors hover:bg-[#f4f4f4] hover:text-ink"
      >
        Preview
      </Link>
      <Link
        to="/chat"
        className="rounded-lg px-2 py-1 text-xs font-medium text-ink/70 transition-colors hover:bg-[#f4f4f4] hover:text-ink"
      >
        Ask AI
      </Link>
      <button
        type="button"
        onClick={() => onDelete(document)}
        disabled={deleting}
        className="rounded-lg px-2 py-1 text-xs font-medium text-red-600 transition-colors hover:bg-[#f4f4f4] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {deleting ? 'Deleting...' : 'Delete'}
      </button>
    </div>
  )
}

function DocumentCard({
  document,
  onDelete,
  deleting,
}: {
  document: DocumentItem
  onDelete: (document: DocumentItem) => void
  deleting: boolean
}) {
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
        {formatFileSize(document.file_size)} · Uploaded{' '}
        {formatDate(document.created_at)}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-ink/50">
        <span>{document.page_count ?? 0} pages</span>
        <span>{document.chunk_count} chunks</span>
      </div>

      {document.error_message ? (
        <p className="mt-2 text-xs text-red-600">{document.error_message}</p>
      ) : null}

      <div className="mt-auto pt-4">
        <DocumentActions
          document={document}
          onDelete={onDelete}
          deleting={deleting}
        />
      </div>
    </article>
  )
}

function DocumentList({
  documents,
  onDelete,
  deletingId,
}: {
  documents: DocumentItem[]
  onDelete: (document: DocumentItem) => void
  deletingId: string | null
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-black/5 bg-white">
      <div className="hidden grid-cols-[minmax(0,1.4fr)_90px_80px_90px_130px_1fr] gap-4 border-b border-black/5 bg-[#f6f7ed] px-5 py-3 text-[10px] font-medium uppercase tracking-wider text-ink/40 md:grid">
        <span>Document</span>
        <span>Type</span>
        <span>Pages</span>
        <span>Chunks</span>
        <span>Status</span>
        <span className="text-right">Actions</span>
      </div>

      <div className="divide-y divide-black/5">
        {documents.map((document) => (
          <div
            key={document.id}
            className="grid gap-3 px-5 py-4 md:grid-cols-[minmax(0,1.4fr)_90px_80px_90px_130px_1fr] md:items-center"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink">
                {document.filename}
              </p>
              <p className="mt-0.5 text-xs text-ink/50">
                {formatFileSize(document.file_size)} · Uploaded{' '}
                {formatDate(document.created_at)}
              </p>
            </div>

            <div>
              <DocumentTypeBadge type={document.file_type} />
            </div>

            <div className="text-xs text-ink/60">
              {document.page_count ?? 0} pages
            </div>

            <div className="text-xs text-ink/60">
              {document.chunk_count} chunks
            </div>

            <div>
              <DocumentStatusBadge status={document.status} />
            </div>

            <div className="md:text-right">
              <DocumentActions
                document={document}
                onDelete={onDelete}
                deleting={deletingId === document.id}
              />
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

function NoResults({ onClear }: { onClear: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#f4f4f4] px-6 py-16 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-[#f6f7ed] text-ink/60">
        <Search className="h-7 w-7" />
      </span>
      <h2 className="mt-4 text-lg font-semibold tracking-tight text-ink">
        No matching documents
      </h2>
      <p className="mt-2 max-w-sm text-sm leading-6 text-ink/60">
        Try adjusting your search or filters to find what you need.
      </p>
      <button
        type="button"
        onClick={onClear}
        className="mt-5 inline-flex h-10 items-center justify-center rounded-xl border border-black/5 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:bg-[#f4f4f4]"
      >
        Clear filters
      </button>
    </div>
  )
}

export function DocumentsPage() {
  const [documents, setDocuments] = useState<DocumentItem[]>([])
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [fileType, setFileType] = useState<FileTypeFilter>('all')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300)
    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    let cancelled = false

    const params: DocumentListParams = {}
    if (debouncedSearch.trim()) {
      params.search = debouncedSearch.trim()
    }
    if (fileType !== 'all') {
      params.file_type = fileType
    }
    if (status !== 'all') {
      params.status = status
    }

    listDocuments(params)
      .then((response) => {
        if (cancelled) {
          return
        }
        setError('')
        setDocuments(response.items)
        setTotal(response.total)
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return
        }
        setDocuments([])
        setTotal(0)
        setError(getApiErrorMessage(error, 'Unable to load documents.'))
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [debouncedSearch, fileType, status, reloadKey])

  function clearFilters() {
    setSearch('')
    setDebouncedSearch('')
    setFileType('all')
    setStatus('all')
  }

  async function handleDelete(document: DocumentItem) {
    const confirmed = window.confirm(
      `Delete "${document.filename}"? This cannot be undone.`,
    )
    if (!confirmed) {
      return
    }

    setDeletingId(document.id)
    setError('')

    try {
      await deleteDocument(document.id)
      setReloadKey((value) => value + 1)
      window.dispatchEvent(new Event(DOCUMENTS_CHANGED_EVENT))
    } catch (error: unknown) {
      setError(getApiErrorMessage(error, 'Unable to delete document.'))
    } finally {
      setDeletingId(null)
    }
  }

  const hasActiveFilters =
    search.trim() !== '' || fileType !== 'all' || status !== 'all'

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
                aria-label={`${isLoading ? 'Loading document count' : `${total} documents`}`}
              >
                {isLoading ? '—' : total}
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
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by filename..."
                  aria-label="Search documents by filename"
                  className="h-10 w-full rounded-xl border border-[#f4f4f4] bg-white pl-9 pr-3 text-sm text-ink placeholder:text-ink/40 focus:border-ink/30 focus:outline-none focus:ring-2 focus:ring-ink/10"
                />
              </div>

              <div className="flex flex-col gap-2">
                <div
                  className="flex flex-wrap items-center gap-2"
                  role="group"
                  aria-label="File type filters"
                >
                  {fileTypeFilters.map((item) => {
                    const active = fileType === item.value

                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setFileType(item.value)}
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

                <div
                  className="flex flex-wrap items-center gap-2"
                  role="group"
                  aria-label="Status filters"
                >
                  {statusFilters.map((item) => {
                    const active = status === item.value

                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setStatus(item.value)}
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
          {error ? (
            <div className="rounded-2xl border border-red-500/20 bg-white p-6 text-center">
              <p className="text-sm font-medium text-red-600">
                Unable to load documents
              </p>
              <p className="mt-1 text-xs text-ink/60">{error}</p>
              <button
                type="button"
                onClick={() => {
                  setError('')
                  setIsLoading(true)
                  setReloadKey((value) => value + 1)
                }}
                className="mt-4 inline-flex h-9 items-center justify-center rounded-xl bg-ink px-4 text-sm font-semibold text-white transition-colors hover:bg-[#333333]"
              >
                Retry
              </button>
            </div>
          ) : isLoading ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-black/5 bg-white px-6 py-16 text-center">
              <LoadingSpinner className="h-6 w-6" label="Loading documents" />
              <p className="mt-3 text-sm text-ink/60">Loading documents...</p>
            </div>
          ) : documents.length === 0 ? (
            hasActiveFilters ? (
              <NoResults onClear={clearFilters} />
            ) : (
              <EmptyState />
            )
          ) : view === 'grid' ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {documents.map((document) => (
                <DocumentCard
                  key={document.id}
                  document={document}
                  onDelete={handleDelete}
                  deleting={deletingId === document.id}
                />
              ))}
            </div>
          ) : (
            <DocumentList
              documents={documents}
              onDelete={handleDelete}
              deletingId={deletingId}
            />
          )}
        </div>
      </section>
    </div>
  )
}