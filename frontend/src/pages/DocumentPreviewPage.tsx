import { ArrowLeft, Download, FileText, Trash2, ZoomIn, ZoomOut } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'

const metadata: Array<[string, string]> = [
  ['Filename', '—'],
  ['Format', '—'],
  ['File Size', '—'],
  ['Pages', '—'],
  ['Chunks', '—'],
  ['Uploaded Date', '—'],
  ['Processing Status', 'Not loaded'],
]

export function DocumentPreviewPage() {
  const { id: documentId } = useParams<{ id: string }>()
  const [summaryNotice, setSummaryNotice] = useState('')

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
                Document Preview
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-md border border-[#f4f4f4] bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-ink/60">
                —
              </span>
              <span className="inline-flex items-center rounded-full border border-black/5 bg-[#f6f7ed] px-2.5 py-1 text-[10px] font-medium text-ink/70">
                Not loaded
              </span>
              <div className="flex items-center gap-2">
                <Link
                  to="/chat"
                  className="inline-flex h-9 items-center rounded-xl bg-ink px-3 text-sm font-semibold text-white transition-colors hover:bg-[#333333]"
                >
                  Ask AI about this doc
                </Link>
                <button
                  type="button"
                  aria-label="Delete document"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-black/5 bg-white text-ink/60 transition-colors hover:bg-[#f4f4f4] hover:text-ink"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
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
                <div className="max-w-md text-center">
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-black/5 bg-white text-ink/60">
                    <FileText className="h-6 w-6" />
                  </span>
                  <h2 className="mt-4 text-base font-semibold text-ink">
                    Document preview not loaded
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-ink/60">
                    Live PDF, DOCX, and TXT rendering will connect once backend
                    file storage is wired in Phase 2.
                  </p>
                  <p className="mt-3 font-mono text-[11px] text-ink/40">
                    Document ID: {documentId ?? '—'}
                  </p>
                </div>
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
                    <dd className="text-right font-medium text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="rounded-2xl bg-ink p-5 text-canvas">
              <h2 className="text-sm font-semibold">AI Summary</h2>
              <p className="mt-2 text-sm leading-6 text-canvas/70">
                This summary will be generated from the selected document and
                its page-level citations.
              </p>
              <button
                type="button"
                onClick={() =>
                  setSummaryNotice(
                    'Summary generation will connect in Phase 4. No summary was generated.',
                  )
                }
                className="mt-4 inline-flex h-9 items-center justify-center rounded-full bg-white px-4 text-sm font-semibold text-ink transition-colors hover:bg-[#f4f4f4]"
              >
                Generate summary
              </button>
              {summaryNotice ? (
                <p
                  role="status"
                  className="mt-3 rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs leading-5 text-canvas/80"
                >
                  {summaryNotice}
                </p>
              ) : null}
            </section>
          </div>
        </div>
      </main>
    </div>
  )
}