import {
  ArrowLeft,
  Download,
  FileText,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { LoadingSpinner } from '../components/common/LoadingSpinner'
import {
  DocumentStatusBadge,
  DocumentTypeBadge,
} from '../components/ui/DocumentBadges'
import { DOCUMENTS_CHANGED_EVENT } from '../hooks/useDocumentCounts'
import { getDocument, deleteDocument, summarizeDocument } from '../services/documentService'
import { getApiErrorMessage } from '../utils/error'
import { formatDate, formatFileSize } from '../utils/format'
import type { DocumentItem, DocumentSummaryResponse } from '../types'

const placeholderMetadata: Array<[string, string]> = [
  ['Filename', '—'],
  ['Format', '—'],
  ['File Size', '—'],
  ['Pages', '—'],
  ['Chunks', '—'],
  ['Status', 'Not loaded'],
  ['Uploaded Date', '—'],
]

export function DocumentPreviewPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [document, setDocument] = useState<DocumentItem | null>(null)
  const [loadedId, setLoadedId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [summary, setSummary] = useState<DocumentSummaryResponse | null>(null)
  const [isSummarizing, setIsSummarizing] = useState(false)
  const [summaryError, setSummaryError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const missingId = !id
  const displayError = missingId ? 'Document not found.' : error
  const currentDocument = document && loadedId === id ? document : null
  const showLoading = Boolean(id) && (loadedId !== id || isLoading)

  useEffect(() => {
    if (!id) {
      return
    }

    let cancelled = false

    getDocument(id)
      .then((data) => {
        if (!cancelled) {
          setLoadedId(id)
          setSummary(null)
          setSummaryError('')
          setError('')
          setDocument(data)
        }
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return
        }
        setDocument(null)
        setLoadedId(id)
        setSummary(null)
        setSummaryError('')
        setError(getApiErrorMessage(error, 'Unable to load document.'))
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [id, reloadKey])

  async function handleDelete() {
    if (!currentDocument) {
      return
    }

    const confirmed = window.confirm(
      `Delete "${currentDocument.filename}"? This cannot be undone.`,
    )
    if (!confirmed) {
      return
    }

    setDeleting(true)
    setError('')

    try {
      await deleteDocument(currentDocument.id)
      window.dispatchEvent(new Event(DOCUMENTS_CHANGED_EVENT))
      navigate('/documents', { replace: true })
    } catch (error: unknown) {
      setError(getApiErrorMessage(error, 'Unable to delete document.'))
    } finally {
      setDeleting(false)
    }
  }

  async function handleSummarize() {
    if (
      !currentDocument ||
      currentDocument.status !== 'ready' ||
      isSummarizing
    ) {
      return
    }

    setIsSummarizing(true)
    setSummaryError('')

    try {
      const result = await summarizeDocument(currentDocument.id)
      setSummary(result)
    } catch (summarizeError: unknown) {
      setSummaryError(
        getApiErrorMessage(
          summarizeError,
          'Unable to generate a summary. Please try again.',
        ),
      )
    } finally {
      setIsSummarizing(false)
    }
  }

  const metadata: Array<[string, string]> = currentDocument
    ? [
        ['Filename', currentDocument.filename],
        ['Format', currentDocument.file_type.toUpperCase()],
        ['File Size', formatFileSize(currentDocument.file_size)],
        ['Pages', currentDocument.page_count !== null ? String(currentDocument.page_count) : '—'],
        ['Chunks', String(currentDocument.chunk_count)],
        ['Status', currentDocument.status],
        ['Uploaded Date', formatDate(currentDocument.created_at)],
      ]
    : placeholderMetadata

  return (
    <div className="bg-canvas">
      <header className="border-b border-black/5 bg-[#f6f7ed]">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/documents"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-ink/60 transition-colors hover:text-ink"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Documents
              </Link>
              <h1 className="text-lg font-semibold tracking-tight text-ink">
                {currentDocument?.filename ?? 'Document Preview'}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {currentDocument ? (
                <DocumentTypeBadge type={currentDocument.file_type} />
              ) : (
                <span className="inline-flex items-center rounded-md border border-[#f4f4f4] bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-ink/60">
                  —
                </span>
              )}
              {currentDocument ? (
                <DocumentStatusBadge status={currentDocument.status} />
              ) : (
                <span className="inline-flex items-center rounded-full border border-black/5 bg-[#f6f7ed] px-2.5 py-1 text-[10px] font-medium text-ink/70">
                  Not loaded
                </span>
              )}
              <div className="flex items-center gap-2">
                <Link
                  to="/chat"
                  className="inline-flex h-9 items-center rounded-xl bg-ink px-3 text-sm font-semibold text-white transition-colors hover:bg-[#333333]"
                >
                  Ask AI about this doc
                </Link>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting || !currentDocument}
                  aria-label="Delete document"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-black/5 bg-white text-ink/60 transition-colors hover:bg-[#f4f4f4] hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {deleting ? (
                    <LoadingSpinner className="h-4 w-4" label="Deleting document" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {displayError ? (
          <div className="mb-4 rounded-2xl border border-red-500/20 bg-white p-4">
            <p className="text-sm font-medium text-red-600">
              Unable to load document
            </p>
            <p className="mt-1 text-xs text-ink/60">{displayError}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setError('')
                  setIsLoading(true)
                  setReloadKey((value) => value + 1)
                }}
                className="inline-flex h-9 items-center justify-center rounded-xl bg-ink px-4 text-sm font-semibold text-white transition-colors hover:bg-[#333333]"
              >
                Retry
              </button>
              <Link
                to="/documents"
                className="inline-flex h-9 items-center justify-center rounded-xl border border-black/5 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:bg-[#f4f4f4]"
              >
                Back to Documents
              </Link>
            </div>
          </div>
        ) : null}

        <div className="grid gap-4 lg:grid-cols-3">
          <section className="lg:col-span-2">
            <div className="overflow-hidden rounded-2xl border border-black/5 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/5 px-3 py-2">
                <span className="text-xs text-ink/50">— / —</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Zoom out"
                    className="grid h-8 w-8 place-items-center rounded-lg text-ink/50 transition-colors hover:bg-[#f4f4f4] hover:text-ink"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Zoom in"
                    className="grid h-8 w-8 place-items-center rounded-lg text-ink/50 transition-colors hover:bg-[#f4f4f4] hover:text-ink"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Download document"
                    className="grid h-8 w-8 place-items-center rounded-lg text-ink/50 transition-colors hover:bg-[#f4f4f4] hover:text-ink"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex min-h-[420px] items-center justify-center bg-[#f6f7ed]/50 px-6 py-10">
                {showLoading ? (
                  <div className="text-center">
                    <LoadingSpinner
                      className="h-6 w-6"
                      label="Loading document"
                    />
                    <p className="mt-3 text-sm text-ink/60">
                      Loading document...
                    </p>
                  </div>
                ) : currentDocument ? (
                  <div className="max-w-md text-center">
                    <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-black/5 bg-white text-ink/60">
                      <FileText className="h-6 w-6" />
                    </span>
                    <h2 className="mt-4 text-base font-semibold text-ink">
                      Document content rendering is not available yet
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-ink/60">
                      Metadata is loaded from the backend. PDF, DOCX, and TXT
                      rendering will connect when the file preview endpoint is
                      available.
                    </p>
                    <p className="mt-3 font-mono text-[11px] text-ink/40">
                      Document ID: {currentDocument.id}
                    </p>
                  </div>
                ) : (
                  <div className="max-w-md text-center">
                    <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-black/5 bg-white text-ink/60">
                      <FileText className="h-6 w-6" />
                    </span>
                    <h2 className="mt-4 text-base font-semibold text-ink">
                      Document preview unavailable
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-ink/60">
                      The document could not be loaded. Try again or return to
                      your document list.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>

          <div className="space-y-4 lg:col-span-1">
            <section className="rounded-2xl border border-black/5 bg-white p-5">
              <h2 className="text-sm font-semibold text-ink">Metadata</h2>
              <dl className="mt-4 space-y-3 text-sm">
                {metadata.map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-start justify-between gap-4 border-b border-black/5 pb-3 last:border-0 last:pb-0"
                  >
                    <dt className="text-ink/50">{label}</dt>
                    <dd className="text-right font-medium text-ink">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              {currentDocument?.status === 'failed' && currentDocument.error_message ? (
                <p className="mt-3 text-xs leading-5 text-red-600">
                  {currentDocument.error_message}
                </p>
              ) : null}
            </section>

            <section className="rounded-2xl bg-ink p-5 text-canvas">
              <h2 className="text-sm font-semibold">AI Summary</h2>
              <p className="mt-2 text-sm leading-6 text-canvas/70">
                {summary
                  ? 'A structured summary generated from this document.'
                  : currentDocument?.status === 'ready'
                    ? 'Get a concise overview and key takeaways from this document.'
                    : 'This summary will be available once processing finishes.'}
              </p>

              <button
                type="button"
                onClick={() => void handleSummarize()}
                disabled={currentDocument?.status !== 'ready' || isSummarizing}
                className="mt-4 inline-flex h-9 items-center justify-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-ink transition-colors hover:bg-[#f4f4f4] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSummarizing ? (
                  <>
                    <LoadingSpinner
                      className="h-3.5 w-3.5"
                      label="Generating summary"
                    />
                    Generating summary...
                  </>
                ) : (
                  'Generate summary'
                )}
              </button>

              {isSummarizing ? (
                <p className="mt-3 text-xs leading-5 text-canvas/60">
                  Generating summary...
                </p>
              ) : null}

              {summary ? (
                <div className="mt-3 whitespace-pre-wrap break-words rounded-xl border border-white/20 bg-white/10 px-3 py-3 text-[13px] leading-6 text-canvas/85">
                  {summary.summary}
                </div>
              ) : null}

              {summaryError ? (
                <p
                  role="alert"
                  className="mt-3 rounded-lg border border-red-300/30 bg-red-500/10 px-3 py-2 text-xs leading-5 text-red-200"
                >
                  {summaryError}
                </p>
              ) : null}
            </section>
          </div>
        </div>
      </main>
    </div>
  )
}