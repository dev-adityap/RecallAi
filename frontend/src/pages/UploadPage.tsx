import { UploadCloud, X } from 'lucide-react'
import { useRef, useState } from 'react'
import type { ChangeEvent, DragEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { cx } from '../components/ui/cn'
import { DOCUMENTS_CHANGED_EVENT } from '../hooks/useDocumentCounts'
import { uploadDocument } from '../services/documentService'
import { getApiErrorMessage } from '../utils/error'
import { formatFileSize } from '../utils/format'

const MAX_FILE_SIZE = 20 * 1024 * 1024
const ALLOWED_EXTENSIONS = ['pdf', 'docx', 'txt']
const pipelineSteps = [
  'Text Extraction',
  'Clean & Chunk',
  'Vector Embeddings',
  'pgvector Index',
]

interface QueueItem {
  id: string
  file: File
  status: 'queued' | 'uploading' | 'ready' | 'failed'
  errorMessage?: string
}

interface UploadSummary {
  total: number
  ready: number
  failed: number
}

function getFileExtension(fileName: string): string {
  return fileName.split('.').pop()?.toLowerCase() ?? ''
}

function StatusPill({ status }: { status: QueueItem['status'] }) {
  const styles = {
    queued: 'border-[#f4f4f4] bg-[#f4f4f4] text-ink/70',
    uploading: 'border-black/5 bg-[#f6f7ed] text-ink/70',
    ready: 'border-[#f4f4f4] bg-[#f4f4f4] text-ink',
    failed: 'border-red-500/20 bg-white text-red-600',
  } as const

  const labels = {
    queued: 'Queued',
    uploading: 'Uploading & Indexing...',
    ready: 'Ready',
    failed: 'Failed',
  } as const

  return (
    <span
      className={cx(
        'shrink-0 rounded-full border px-2 py-1 text-[10px] font-medium',
        styles[status],
      )}
    >
      {labels[status]}
    </span>
  )
}

export function UploadPage() {
  const [queueItems, setQueueItems] = useState<QueueItem[]>([])
  const [errors, setErrors] = useState<string[]>([])
  const [summary, setSummary] = useState<UploadSummary | null>(null)
  const [dragging, setDragging] = useState(false)
  const [isIndexing, setIsIndexing] = useState(false)
  const [collectionId, setCollectionId] = useState('general')
  const inputRef = useRef<HTMLInputElement>(null)

  function addFiles(fileList: FileList | null) {
    if (isIndexing) {
      return
    }

    if (!fileList) {
      return
    }

    const incoming = Array.from(fileList)
    const nextFiles: QueueItem[] = []
    const nextErrors: string[] = []

    for (const file of incoming) {
      const extension = getFileExtension(file.name)

      if (!ALLOWED_EXTENSIONS.includes(extension)) {
        nextErrors.push(
          `${file.name} was not added. Supported formats: PDF, DOCX, TXT.`,
        )
        continue
      }

      if (file.size > MAX_FILE_SIZE) {
        nextErrors.push(
          `${file.name} was not added. Maximum file size is 20 MB.`,
        )
        continue
      }

      nextFiles.push({
        id: `${file.name}-${file.size}-${file.lastModified}-${nextFiles.length}`,
        file,
        status: 'queued',
      })
    }

    if (nextFiles.length > 0) {
      setQueueItems((current) => [...current, ...nextFiles])
    }

    setErrors(nextErrors)
    setSummary(null)
  }

  function handleFileInput(event: ChangeEvent<HTMLInputElement>) {
    addFiles(event.target.files)
    event.target.value = ''
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    addFiles(event.dataTransfer.files)
  }

  function updateQueueItem(
    id: string,
    status: QueueItem['status'],
    errorMessage?: string,
  ) {
    setQueueItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, status, errorMessage } : item,
      ),
    )
  }

  function removeFile(id: string) {
    if (isIndexing) {
      return
    }

    setQueueItems((current) => current.filter((item) => item.id !== id))
    setErrors([])
    setSummary(null)
  }

  async function handleStartIndexing() {
    if (queueItems.length === 0) {
      setErrors((current) =>
        current.length > 0
          ? current
          : ['Select at least one file before starting indexing.'],
      )
      return
    }

    setIsIndexing(true)
    setSummary(null)

    const selectedCollectionId =
      collectionId === 'general' ? undefined : collectionId

    let readyCount = 0
    let failedCount = 0

    for (const item of queueItems) {
      updateQueueItem(item.id, 'uploading')

      try {
        await uploadDocument(item.file, selectedCollectionId)
        updateQueueItem(item.id, 'ready')
        readyCount += 1
      } catch (error) {
        updateQueueItem(
          item.id,
          'failed',
          getApiErrorMessage(error, 'Upload failed. Please try again.'),
        )
        failedCount += 1
      }
    }

    setIsIndexing(false)
    setSummary({
      total: queueItems.length,
      ready: readyCount,
      failed: failedCount,
    })
    window.dispatchEvent(new Event(DOCUMENTS_CHANGED_EVENT))
  }

  return (
    <div className="bg-canvas">
      <section className="border-b border-black/5 bg-[#f6f7ed]">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Upload Documents
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink/60">
            Add PDF, DOCX, or TXT files to extract, chunk, and index them into
            your personal memory.
          </p>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div
                role="button"
                tabIndex={0}
                onClick={() => {
                  if (!isIndexing) {
                    inputRef.current?.click()
                  }
                }}
                onKeyDown={(event) => {
                  if ((event.key === 'Enter' || event.key === ' ') && !isIndexing) {
                    event.preventDefault()
                    inputRef.current?.click()
                  }
                }}
                onDragOver={(event) => {
                  if (isIndexing) {
                    event.preventDefault()
                    return
                  }
                  event.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                aria-busy={isIndexing}
                className={cx(
                  'flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#1f1f1f]/20 px-6 py-12 text-center transition-colors',
                  isIndexing
                    ? 'cursor-not-allowed opacity-70'
                    : cx(
                        'cursor-pointer hover:bg-[#f6f7ed]/30',
                        dragging ? 'bg-[#f6f7ed]/50' : 'bg-white',
                      ),
                )}
              >
                <span className="grid h-12 w-12 place-items-center rounded-full bg-[#f6f7ed] text-ink">
                  <UploadCloud className="h-6 w-6" />
                </span>
                <p className="mt-4 text-sm font-medium text-ink">
                  {isIndexing
                    ? 'Indexing in progress...'
                    : 'Drag and drop files here, or click to browse'}
                </p>
                <p className="mt-1 text-xs text-ink/50">
                  PDF, DOCX, or TXT · up to 20 MB each
                </p>
              </div>

              <input
                ref={inputRef}
                type="file"
                accept=".pdf,.docx,.txt"
                multiple
                disabled={isIndexing}
                className="hidden"
                onChange={handleFileInput}
              />

              {errors.length > 0 ? (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-black/5 bg-[#f6f7ed] px-3 py-2.5 text-xs leading-5 text-ink/70"
                >
                  <ul className="list-disc space-y-1 pl-4">
                    {errors.map((error) => (
                      <li key={error}>{error}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {queueItems.length > 0 ? (
                <div className="mt-4 rounded-2xl border border-black/5 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium uppercase tracking-wider text-ink/40">
                      Selected files
                    </p>
                    <span className="text-xs text-ink/50">
                      {queueItems.length}
                    </span>
                  </div>

                  <ul className="mt-3 divide-y divide-black/5">
                    {queueItems.map((item) => (
                      <li
                        key={item.id}
                        className="flex flex-wrap items-start gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f6f7ed] text-ink/70">
                          <UploadCloud className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-ink">
                            {item.file.name}
                          </p>
                          <p className="text-xs text-ink/50">
                            {formatFileSize(item.file.size)}
                          </p>
                          {item.status === 'failed' && item.errorMessage ? (
                            <p className="mt-1 text-xs text-red-600">
                              {item.errorMessage}
                            </p>
                          ) : null}
                        </div>
                        <StatusPill status={item.status} />
                        <button
                          type="button"
                          onClick={() => removeFile(item.id)}
                          disabled={isIndexing}
                          aria-label={`Remove ${item.file.name}`}
                          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-ink/40 transition-colors hover:bg-[#f4f4f4] hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="mt-4 max-w-sm">
                <label
                  htmlFor="collection"
                  className="mb-2 block text-sm font-medium text-ink/70"
                >
                  Collection
                </label>
                <select
                  id="collection"
                  value={collectionId}
                  onChange={(event) => setCollectionId(event.target.value)}
                  disabled={isIndexing}
                  className="h-10 w-full rounded-xl border border-[#f4f4f4] bg-white px-3 text-sm text-ink focus:border-ink/30 focus:outline-none focus:ring-2 focus:ring-ink/10 disabled:cursor-not-allowed disabled:bg-[#f4f4f4] disabled:text-ink/40"
                >
                  <option value="general">General / Uncategorized</option>
                </select>
              </div>

              <Button
                type="button"
                onClick={handleStartIndexing}
                size="lg"
                className="mt-4 w-full"
                disabled={isIndexing || queueItems.length === 0}
              >
                {isIndexing ? 'Indexing...' : 'Start indexing'}
              </Button>

              {summary ? (
                <div className="mt-4 rounded-2xl border border-black/5 bg-[#f6f7ed] p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-medium text-ink">
                        Indexing finished
                      </p>
                      <p className="mt-1 text-xs text-ink/60">
                        {summary.ready} ready · {summary.failed} failed ·{' '}
                        {summary.total} total
                      </p>
                    </div>
                    <Link
                      to="/documents"
                      className="inline-flex h-9 items-center justify-center rounded-full bg-white px-4 text-sm font-semibold text-ink transition-colors hover:bg-[#f4f4f4]"
                    >
                      View Documents
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="space-y-4 lg:col-span-1">
              <div className="rounded-3xl bg-ink p-6 text-canvas">
                <h2 className="text-sm font-semibold">Processing Pipeline</h2>
                <p className="mt-1 text-xs text-canvas/60">
                  From upload to searchable vector index.
                </p>
                <ol className="mt-5 space-y-4">
                  {pipelineSteps.map((step, index) => (
                    <li key={step} className="flex items-start gap-3">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-white/20 bg-white/10 text-[10px] font-semibold text-canvas">
                        {index + 1}
                      </span>
                      <span className="pt-0.5 text-sm leading-6 text-canvas/80">
                        {step}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-3xl border border-black/5 bg-[#f6f7ed] p-6">
                <h2 className="text-sm font-semibold text-ink">Supported files</h2>
                <p className="mt-1 text-xs text-ink/60">
                  Everything we accept for indexing.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {['PDF', 'DOCX', 'TXT'].map((format) => (
                    <span
                      key={format}
                      className="rounded-full border border-[#f4f4f4] bg-white px-3 py-1 text-xs font-medium text-ink"
                    >
                      {format}
                    </span>
                  ))}
                </div>
                <div className="mt-4 rounded-xl border border-[#f4f4f4] bg-white px-3 py-3">
                  <p className="text-xs font-medium text-ink">
                    Recommended max size
                  </p>
                  <p className="mt-0.5 text-xs text-ink/60">20 MB per file</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}