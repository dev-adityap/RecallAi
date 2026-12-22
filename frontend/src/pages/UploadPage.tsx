import { FileText, UploadCloud, X } from 'lucide-react'
import { useRef, useState } from 'react'
import type { ChangeEvent, DragEvent } from 'react'
import { Button } from '../components/ui/Button'
import { cx } from '../components/ui/cn'

const MAX_FILE_SIZE = 20 * 1024 * 1024
const ALLOWED_EXTENSIONS = ['pdf', 'docx', 'txt']
const pipelineSteps = [
  'Text Extraction',
  'Clean & Chunk',
  'Vector Embeddings',
  'pgvector Index',
]

interface SelectedFile {
  id: string
  file: File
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

function getFileExtension(fileName: string): string {
  return fileName.split('.').pop()?.toLowerCase() ?? ''
}

export function UploadPage() {
  const [files, setFiles] = useState<SelectedFile[]>([])
  const [errors, setErrors] = useState<string[]>([])
  const [notice, setNotice] = useState('')
  const [dragging, setDragging] = useState(false)
  const [collectionId, setCollectionId] = useState('general')
  const inputRef = useRef<HTMLInputElement>(null)

  function addFiles(fileList: FileList | null) {
    if (!fileList) {
      return
    }

    const incoming = Array.from(fileList)
    const nextFiles: SelectedFile[] = []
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
      })
    }

    if (nextFiles.length > 0) {
      setFiles((current) => [...current, ...nextFiles])
    }

    setErrors(nextErrors)
    setNotice('')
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

  function removeFile(id: string) {
    setFiles((current) => current.filter((item) => item.id !== id))
    setErrors([])
    setNotice('')
  }

  function handleStartIndexing() {
    if (files.length === 0) {
      setErrors(['Select at least one file before starting indexing.'])
      setNotice('')
      return
    }

    if (errors.length > 0) {
      setNotice('')
      return
    }

    setErrors([])
    setNotice(
      'Backend upload and pgvector ingestion (POST /api/v1/documents/upload) will connect in Phase 2. No files were uploaded.',
    )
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
                onClick={() => inputRef.current?.click()}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    inputRef.current?.click()
                  }
                }}
                onDragOver={(event) => {
                  event.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                className={cx(
                  'flex cursor-pointer flex-col items-center justify-center rounded-3xl border border-dashed border-[#1f1f1f]/20 px-6 py-12 text-center transition-colors',
                  dragging
                    ? 'bg-[#f6f7ed]/50'
                    : 'bg-white hover:bg-[#f6f7ed]/30',
                )}
              >
                <span className="grid h-12 w-12 place-items-center rounded-full bg-[#f6f7ed] text-ink">
                  <UploadCloud className="h-6 w-6" />
                </span>
                <p className="mt-4 text-sm font-medium text-ink">
                  Drag and drop files here, or click to browse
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
                className="hidden"
                onChange={handleFileInput}
              />

              {errors.length > 0 ? (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-black/5 bg-[#f6f7ed] px-3 py-2.5 text-xs leading-5 text-ink/70"
                >
                  <p className="font-medium text-ink">Some files were not added.</p>
                  <ul className="mt-1 list-disc space-y-1 pl-4">
                    {errors.map((error) => (
                      <li key={error}>{error}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {files.length > 0 ? (
                <div className="mt-4 rounded-2xl border border-black/5 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium uppercase tracking-wider text-ink/40">
                      Selected files
                    </p>
                    <span className="text-xs text-ink/50">{files.length}</span>
                  </div>

                  <ul className="mt-3 divide-y divide-black/5">
                    {files.map(({ id, file }) => (
                      <li key={id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f6f7ed] text-ink/70">
                          <FileText className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-ink">
                            {file.name}
                          </p>
                          <p className="text-xs text-ink/50">
                            {formatFileSize(file.size)}
                          </p>
                        </div>
                        <span className="rounded-full bg-[#f4f4f4] px-2 py-1 text-[10px] font-medium text-ink/70">
                          Queued
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFile(id)}
                          aria-label={`Remove ${file.name}`}
                          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-ink/40 transition-colors hover:bg-[#f4f4f4] hover:text-ink"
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
                  className="h-10 w-full rounded-xl border border-[#f4f4f4] bg-white px-3 text-sm text-ink focus:border-ink/30 focus:outline-none focus:ring-2 focus:ring-ink/10"
                >
                  <option value="general">General / Uncategorized</option>
                </select>
              </div>

              <Button
                type="button"
                onClick={handleStartIndexing}
                size="lg"
                className="mt-4 w-full"
              >
                Start indexing
              </Button>

              {notice ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-4 rounded-xl border border-black/5 bg-[#f6f7ed] px-3 py-2.5 text-xs leading-5 text-ink/70"
                >
                  {notice}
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