import { ArrowRight, ArrowUpRight, Layers, MessageSquare, Upload } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { cx } from '../components/ui/cn'
import { useDocumentCounts } from '../hooks/useDocumentCounts'
import { listSessions } from '../services/chatService'
import { getApiErrorMessage } from '../utils/error'
import type { ChatSession } from '../types'

const days = ['M', 'T', 'W', 'T', 'F']

const pipelineSteps = ['Extract', 'Chunk & Embed', 'pgvector']

function DocumentsIndexedChart() {
  return (
    <div className="rounded-2xl border border-black/5 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-ink">Documents indexed</h3>
          <p className="mt-1 text-xs text-ink/50">Last 5 days</p>
        </div>
        <span className="rounded-full bg-[#f4f4f4] px-2 py-1 text-[10px] font-medium text-ink/60">
          Last 5 days
        </span>
      </div>

      <div className="mt-5 flex h-32 items-end gap-3" aria-hidden="true">
        {days.map((day) => (
          <div key={day} className="flex flex-1 flex-col items-center gap-2">
            <div className="flex h-24 w-full items-end justify-center">
              <div
                className="w-full max-w-6 rounded-t-md bg-ink"
                style={{ height: '8px' }}
              />
            </div>
            <span className="text-[10px] text-ink/40">{day}</span>
          </div>
        ))}
      </div>

      <p className="mt-3 text-xs text-ink/50">No documents indexed yet.</p>
    </div>
  )
}

function IndexingGauge() {
  const radius = 48
  const circumference = 2 * Math.PI * radius

  return (
    <div className="rounded-2xl border border-black/5 bg-white p-5">
      <p className="text-xs font-medium uppercase tracking-wider text-ink/40">
        Workspace status
      </p>

      <div className="relative mx-auto mt-4 h-32 w-32">
        <svg
          viewBox="0 0 120 120"
          className="h-full w-full"
          role="img"
          aria-label="Indexing readiness 0 percent"
        >
          <circle
            cx="60"
            cy="60"
            r="48"
            fill="none"
            stroke="#f4f4f4"
            strokeWidth="6"
          />
          <circle
            cx="60"
            cy="60"
            r="48"
            fill="none"
            stroke="#1f1f1f"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference}
            transform="rotate(-90 60 60)"
          />
          {Array.from({ length: 12 }).map((_, index) => {
            const major = index % 3 === 0

            return (
              <line
                key={index}
                x1="60"
                y1={major ? 5 : 7}
                x2="60"
                y2={major ? 10 : 11}
                stroke="#1f1f1f"
                strokeWidth="1"
                transform={`rotate(${index * 30} 60 60)`}
              />
            )
          })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold tracking-tight text-ink">
            0%
          </span>
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-ink/40">
            Indexing readiness
          </span>
        </div>
      </div>
    </div>
  )
}

export function DashboardPage() {
  const { total, statusCounts, isLoading, error, refresh } = useDocumentCounts()
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [isChatLoading, setIsChatLoading] = useState(true)
  const [chatError, setChatError] = useState('')

  useEffect(() => {
    let cancelled = false

    listSessions().then(
      (value) => {
        if (cancelled) {
          return
        }
        setSessions(value)
        setChatError('')
      },
      (error: unknown) => {
        if (cancelled) {
          return
        }
        setChatError(
          getApiErrorMessage(
            error,
            'Unable to load chat conversations.',
          ),
        )
      },
    ).finally(() => {
      if (!cancelled) {
        setIsChatLoading(false)
      }
    })
  }, [])

  const chatMessageCount = sessions.reduce(
    (total, session) => total + session.message_count,
    0,
  )

  const kpis = [
    {
      value: isLoading ? '—' : String(total),
      label: 'Total documents',
      href: '/documents',
    },
    {
      value: isChatLoading ? '—' : String(sessions.length),
      label: 'AI conversations',
      href: '/chat',
    },
    {
      value: isChatLoading ? '—' : String(chatMessageCount),
      label: 'AI messages',
      href: '/chat',
    },
  ]

  const filters = [
    { label: 'All', count: isLoading ? '—' : total },
    { label: 'Ready', count: isLoading ? '—' : statusCounts.ready },
    {
      label: 'Processing',
      count: isLoading ? '—' : statusCounts.processing,
    },
    { label: 'Failed', count: isLoading ? '—' : statusCounts.failed },
  ]

  return (
    <div className="bg-canvas">
      <h1 className="sr-only">Dashboard</h1>

      <div className="overflow-hidden rounded-3xl border border-black/5 bg-white">
        <section className="border-b border-black/5 bg-[#f6f7ed] px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <DocumentsIndexedChart />
            </div>

            <div className="lg:col-span-3">
              <IndexingGauge />
            </div>

            <div className="lg:col-span-4">
<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {kpis.map((kpi) => (
                <Link
                  key={kpi.label}
                  to={kpi.href}
                  className="group flex items-center justify-between rounded-2xl border border-black/5 bg-white p-5 transition-colors hover:border-black/5"
                >
                  <div>
                    <p className="text-3xl font-semibold tracking-tight text-ink">
                      {kpi.value}
                    </p>
                    <p className="mt-1 text-xs text-ink/60">{kpi.label}</p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-ink/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              ))}
            </div>
            {chatError ? (
              <p className="mt-2 text-[11px] leading-5 text-red-600">
                {chatError}
              </p>
            ) : null}
          </div>
          </div>
        </section>

        <section className="bg-white px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-ink/40">
                Recent Activity
              </p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight text-ink">
                Knowledge Base
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {filters.map((filter) => {
                const active = filter.label === 'All'

                return (
                  <button
                    key={filter.label}
                    type="button"
                    aria-pressed={active}
                    className={cx(
                      'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                      active
                        ? 'border-[#f4f4f4] bg-[#f4f4f4] text-ink'
                        : 'border-black/5 bg-white text-ink/60 hover:bg-[#f4f4f4] hover:text-ink',
                    )}
                  >
                    {filter.label}
                    <span
                      className={cx(
                        'text-[10px]',
                        active ? 'text-ink/60' : 'text-ink/40',
                      )}
                    >
                      {filter.count}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {error ? (
            <div className="mt-6 rounded-2xl border border-red-500/20 bg-white p-4 text-xs leading-5 text-ink/70">
              {error}{' '}
              <button
                type="button"
                onClick={refresh}
                className="font-medium text-ink underline-offset-4 hover:underline"
              >
                Retry
              </button>
            </div>
          ) : !isLoading && total === 0 ? (
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="flex h-full flex-col rounded-3xl border border-dashed border-[#f4f4f4] bg-white p-6">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#f4f4f4] text-ink">
                <Upload className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold tracking-tight text-ink">
                Upload your first PDF, DOCX, or TXT
              </h3>
              <p className="mt-2 text-sm leading-6 text-ink/60">
                Your knowledge base starts with a single document.
              </p>
              <Link
                to="/upload"
                className="mt-4 inline-flex h-9 items-center justify-center rounded-xl bg-ink px-4 text-sm font-semibold text-white transition-colors hover:bg-[#333333]"
              >
                Upload document
              </Link>
            </div>

            <div className="flex h-full flex-col rounded-3xl bg-ink p-6 text-canvas">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-white">
                <MessageSquare className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold tracking-tight">
                Ask your knowledge base
              </h3>
              <p className="mt-2 text-sm leading-6 text-canvas/70">
                Get grounded answers with exact page citations from your own
                documents.
              </p>
              <Link
                to="/chat"
                className="mt-4 inline-flex h-9 items-center justify-center rounded-full bg-white px-4 text-sm font-semibold text-ink transition-colors hover:bg-[#f4f4f4]"
              >
                Ask questions
              </Link>
            </div>

            <div className="flex h-full flex-col rounded-3xl border border-black/5 bg-[#f6f7ed] p-6">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-ink">
                <Layers className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold tracking-tight text-ink">
                Processing Pipeline
              </h3>
              <p className="mt-1 text-xs text-ink/50">
                How a document becomes searchable.
              </p>
              <ol className="mt-4 space-y-2">
                {pipelineSteps.map((step, index) => (
                  <li
                    key={step}
                    className="flex items-center gap-2 text-xs text-ink/70"
                  >
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-black/5 bg-white text-[10px] font-medium text-ink">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                    {index < pipelineSteps.length - 1 ? (
                      <ArrowRight className="ml-auto h-3.5 w-3.5 text-ink/30" />
                    ) : null}
                  </li>
                ))}
              </ol>
            </div>
          </div>
          ) : null}
        </section>
      </div>
    </div>
  )
}