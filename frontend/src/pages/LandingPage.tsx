import {
  BookOpen,
  Check,
  FileText,
  Layers,
  MessageCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cx } from '../components/ui/cn'

const steps = [
  {
    icon: Upload,
    title: 'Upload & Parse',
    description:
      'Add PDFs, DOCX, TXT, notes, and research papers. RecallAI extracts the content and prepares it for search.',
  },
  {
    icon: Search,
    title: 'Semantic Indexing',
    description:
      'Your documents are turned into meaningful embeddings so related ideas connect, not just matching keywords.',
  },
  {
    icon: MessageCircle,
    title: 'Ask with Citations',
    description:
      'Ask grounded, natural-language questions and receive answers backed by exact page references.',
  },
] as const

const capabilities: Array<{
  icon: LucideIcon
  title: string
  description: string
  inverted?: boolean
  className?: string
  id?: string
}> = [
  {
    icon: MessageCircle,
    title: 'Grounded RAG Answers',
    description:
      'Answers drawn from your own documents, with context pulled from the most relevant passages.',
    className: 'md:col-span-2',
  },
  {
    icon: BookOpen,
    title: 'Exact Source Citations',
    description:
      'Every response can point to the exact page and passage behind it, so you can verify instead of guessing.',
  },
  {
    icon: Search,
    title: 'Semantic Search',
    description:
      'Find documents and moments by meaning, not just keywords, across your entire knowledge base.',
  },
  {
    icon: Layers,
    title: 'Document Collections',
    description:
      'Group research, notes, and project files into collections that stay organized and easy to revisit.',
    className: 'md:col-span-2',
  },
  {
    icon: FileText,
    title: 'Instant Summaries',
    description:
      'Get quick overviews of long papers and reports before you dive into the details.',
  },
  {
    icon: ShieldCheck,
    title: 'Private by Design',
    description:
      'Your documents remain yours. Private-by-design workflows keep personal knowledge under your control.',
    inverted: true,
    id: 'security',
    className: 'md:col-span-2',
  },
]

const bars = [35, 55, 45, 70, 60, 90, 75, 50, 80]

function CapabilityCard({
  icon: Icon,
  title,
  description,
  inverted = false,
  className,
  id,
}: {
  icon: LucideIcon
  title: string
  description: string
  inverted?: boolean
  className?: string
  id?: string
}) {
  return (
    <div
      id={id}
      className={cx(
        'scroll-mt-24 rounded-3xl border p-6 transition-colors',
        inverted
          ? 'border-white/10 bg-ink text-white'
          : 'border-black/5 bg-white text-ink hover:border-black/5',
        className,
      )}
    >
      <div
        className={cx(
          'grid h-10 w-10 place-items-center rounded-xl',
          inverted ? 'bg-white/10 text-white' : 'bg-[#f4f4f4] text-ink',
        )}
      >
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-base font-semibold tracking-tight">{title}</h3>
      <p
        className={cx(
          'mt-2 text-sm leading-6',
          inverted ? 'text-white/70' : 'text-ink/60',
        )}
      >
        {description}
      </p>
    </div>
  )
}

function WorkspacePreview() {
  return (
    <div className="mx-auto mt-16 max-w-5xl">
      <div className="overflow-hidden rounded-3xl border border-black/5 bg-white">
        <div className="flex min-h-[420px]">
          <aside className="hidden w-44 shrink-0 border-r border-black/5 bg-white p-4 md:block">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-ink text-white">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <span className="text-sm font-semibold text-ink">RecallAI</span>
            </div>

            <nav className="mt-6 space-y-1" aria-label="Workspace preview">
              {['Dashboard', 'Documents', 'Upload', 'Chat'].map((item, index) => (
                <span
                  key={item}
                  className={cx(
                    'flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium',
                    index === 0
                      ? 'bg-[#f4f4f4] text-ink'
                      : 'text-ink/40',
                  )}
                >
                  <span
                    className={cx(
                      'h-1.5 w-1.5 rounded-full',
                      index === 0 ? 'bg-ink' : 'bg-ink/20',
                    )}
                  />
                  {item}
                </span>
              ))}
            </nav>

            <div className="mt-6 rounded-xl border border-black/5 bg-[#f6f7ed] p-3">
              <p className="text-[10px] font-medium uppercase tracking-wider text-ink/40">
                Workspace
              </p>
              <p className="mt-1 text-xs font-medium text-ink">Personal</p>
            </div>
          </aside>

          <div className="min-w-0 flex-1 bg-canvas">
            <div className="border-b border-black/5 bg-[#f6f7ed] p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 rounded-xl border border-black/5 bg-white px-3 py-2">
                  <Search className="h-3.5 w-3.5 text-ink/40" />
                  <span className="text-xs text-ink/40">
                    Ask a question about your documents...
                  </span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-black/5 bg-white px-3 py-2">
                  <Check className="h-3.5 w-3.5 text-ink" />
                  <span className="text-xs font-medium text-ink">
                    Citation score 98
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-end justify-between gap-4">
                <div className="flex h-10 items-end gap-1" aria-hidden="true">
                  {bars.map((height, index) => (
                    <span
                      key={`${height}-${index}`}
                      className={cx(
                        'w-1 rounded-sm',
                        index === 4 ? 'bg-ink' : 'bg-ink/20',
                      )}
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-ink/40">
                    Citations
                  </span>
                  <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#f4f4f4] sm:w-24">
                    <div className="h-full w-[98%] rounded-full bg-ink" />
                  </div>
                  <span className="text-[10px] font-semibold text-ink">98%</span>
                </div>
              </div>
            </div>

            <div className="space-y-3 p-4">
              <div className="rounded-2xl border border-black/5 bg-white p-4">
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f4f4f4] text-ink">
                    <FileText className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium text-ink">
                        Q3 Strategy Brief.pdf
                      </p>
                      <span className="shrink-0 rounded-full bg-[#f4f4f4] px-2 py-0.5 text-[10px] font-medium text-ink/70">
                        Ready
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-ink/50">
                      PDF · 12 pages · Processed
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-black/5 bg-white p-4">
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f4f4f4] text-ink">
                    <FileText className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium text-ink">
                        Market Research.docx
                      </p>
                      <span className="shrink-0 rounded-full bg-[#f4f4f4] px-2 py-0.5 text-[10px] font-medium text-ink/70">
                        Ready
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-ink/50">
                      DOCX · 8 pages · Processed
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-ink p-4 text-white">
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-white">
                    <FileText className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium text-white">
                        Grounded answer
                      </p>
                      <span className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[10px] font-medium text-white/80">
                        Active
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-white/60">
                      Q3 Strategy Brief.pdf
                    </p>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-6 text-white/80">
                  Pipeline grew 18% after the mid-quarter expansion, driven by
                  two enterprise renewals.
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-lg border border-white/20 bg-white/10 px-2 py-1 text-[10px] font-medium text-white/80">
                    Page 4
                  </span>
                  <span className="rounded-lg border border-white/20 bg-white/10 px-2 py-1 text-[10px] font-medium text-white/80">
                    Page 11
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function LandingPage() {
  return (
    <div className="bg-canvas">
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 sm:pt-24 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[rgba(31,31,31,0.08)] bg-[#f4f4f4] px-3 py-1 text-xs font-medium text-ink">
            <Sparkles className="h-3.5 w-3.5 text-ink/70" />
            Personal Knowledge Engine · RAG-powered
          </span>

          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-ink sm:text-5xl lg:text-6xl">
            Your documents. One intelligent memory.
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-ink/60 sm:text-lg">
            Upload PDFs, DOCX, TXT, notes, and research papers into one searchable
            workspace. Then ask grounded, natural-language questions and get
            answers with exact page citations.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/register"
              className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-ink px-5 text-sm font-semibold text-white transition-colors hover:bg-[#333333] sm:w-auto"
            >
              Get started free
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-black/5 bg-white px-5 text-sm font-semibold text-ink transition-colors hover:bg-[#f4f4f4] sm:w-auto"
            >
              See how it works
            </a>
          </div>
        </div>

        <WorkspacePreview />
      </section>

      <section
        id="how-it-works"
        className="scroll-mt-24 border-y border-black/5 bg-white py-20 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink/40">
              How it works
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              From upload to cited answer.
            </h2>
            <p className="mt-3 text-sm leading-6 text-ink/60">
              Three simple steps turn your files into a searchable,
              source-backed knowledge base.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = step.icon

              return (
                <div
                  key={step.title}
                  className="rounded-3xl border border-black/5 bg-[#f6f7ed] p-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="grid h-10 w-10 place-items-center rounded-xl border border-black/5 bg-white text-ink">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-xs font-semibold text-ink/30">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold tracking-tight text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-ink/60">
                    {step.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section
        id="features"
        className="scroll-mt-24 bg-canvas py-20 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink/40">
              Core capabilities
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              One memory. Every source.
            </h2>
            <p className="mt-3 text-sm leading-6 text-ink/60">
              A focused set of capabilities designed for how people actually
              research, read, and make decisions.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {capabilities.map((capability) => (
              <CapabilityCard key={capability.title} {...capability} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-canvas px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="rounded-3xl bg-ink px-6 py-12 text-center text-canvas sm:px-12 sm:py-16">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Build your searchable knowledge base today.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-canvas/70">
              Upload once. Ask anything. Every answer grounded in your own
              sources.
            </p>
            <Link
              to="/register"
              className="mt-8 inline-flex h-11 items-center justify-center rounded-full bg-white px-6 text-sm font-semibold text-ink transition-colors hover:bg-[#f4f4f4]"
            >
              Create free account
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}