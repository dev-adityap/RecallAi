import {
  Menu,
  Plus,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { cx } from '../components/ui/cn'
import {
  askQuestion,
  deleteSession,
  getSessionMessages,
  listSessions,
} from '../services/chatService'
import { listDocuments } from '../services/documentService'
import { getApiErrorMessage } from '../utils/error'
import { formatDate } from '../utils/format'
import type {
  ChatCitation,
  ChatMessage,
  ChatSession,
  DocumentItem,
} from '../types'

const prompts = [
  'Summarize my latest uploaded document',
  'Explain a concept from my notes in simple language',
  'Compare two uploaded documents',
  'Find key takeaways and action items',
]

function AssistantLoadingBubble() {
  return (
    <div className="flex justify-start">
      <div className="max-w-[85%] rounded-2xl border border-black/5 bg-white px-4 py-3 text-sm leading-6 text-ink sm:max-w-[70%]">
        <span className="text-ink/70">
          Searching documents &amp; generating answer...
        </span>
        <span className="ml-1 inline-flex items-center gap-1 align-middle">
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className="h-1 w-1 rounded-full bg-ink animate-pulse"
              style={{ animationDelay: `${index * 150}ms` }}
            />
          ))}
        </span>
      </div>
    </div>
  )
}

function CitationBadge({ citation }: { citation: ChatCitation }) {
  const [showPreview, setShowPreview] = useState(false)

  return (
    <div
      className="relative"
      onMouseEnter={() => setShowPreview(true)}
      onMouseLeave={() => setShowPreview(false)}
      onFocus={() => setShowPreview(true)}
      onBlur={() => setShowPreview(false)}
    >
      <Link
        to={`/documents/${citation.document_id}`}
        title={citation.excerpt}
        className="rounded-full border border-black/5 bg-[#f6f7ed] px-2 py-1 text-[11px] text-ink/70 transition-colors hover:bg-[#f4f4f4] hover:text-ink"
      >
        {citation.filename}
        {citation.page_number != null ? ` · p. ${citation.page_number}` : ''}
      </Link>
      {showPreview ? (
        <div className="absolute left-0 top-full z-20 mt-2 w-64 rounded-xl border border-black/5 bg-white p-3 text-xs leading-5 text-ink/70 shadow-sm">
          <p className="font-semibold text-ink">{citation.filename}</p>
          <p className="mt-1 whitespace-pre-wrap">{citation.excerpt}</p>
        </div>
      ) : null}
    </div>
  )
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user'

  return (
    <div className={cx('flex', isUser ? 'justify-end' : 'justify-start')}>
      <div
        className={cx(
          'max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 sm:max-w-[70%]',
          isUser
            ? 'bg-ink text-canvas'
            : 'border border-black/5 bg-white text-ink',
        )}
      >
        <p className="whitespace-pre-wrap break-words">{message.content}</p>

        {!isUser && message.citations && message.citations.length > 0 ? (
          <div className="mt-3 border-t border-black/5 pt-3">
            <p className="text-[10px] font-medium uppercase tracking-wider text-ink/40">
              Source citations
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {message.citations.map((citation, index) => (
                <CitationBadge
                  key={`${citation.document_id}-${citation.page_number ?? 'none'}-${index}`}
                  citation={citation}
                />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function MessageList({
  messages,
  isSending,
}: {
  messages: ChatMessage[]
  isSending: boolean
}) {
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, isSending])

  return (
    <div className="space-y-4">
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} />
      ))}
      {isSending ? <AssistantLoadingBubble /> : null}
      <div ref={endRef} />
    </div>
  )
}

function ConversationRail({
  sessions,
  activeSessionId,
  isLoading,
  onSelect,
  onNewChat,
  onDelete,
  onClose,
}: {
  sessions: ChatSession[]
  activeSessionId: string | null
  isLoading: boolean
  onSelect: (sessionId: string) => void
  onNewChat: () => void
  onDelete: (sessionId: string, event: MouseEvent<HTMLButtonElement>) => void
  onClose: () => void
}) {
  return (
    <aside
      aria-label="Conversation history"
      className="flex h-full w-64 shrink-0 flex-col border-r border-black/5 bg-white"
    >
      <div className="flex h-16 items-center justify-between border-b border-black/5 px-4">
        <p className="text-sm font-semibold text-ink">Recents</p>
        <button
          type="button"
          aria-label="Close conversation history"
          onClick={onClose}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink/50 transition-colors hover:bg-[#f4f4f4] hover:text-ink lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        <button
          type="button"
          onClick={onNewChat}
          disabled={isLoading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          + New chat
        </button>

        <div className="mt-3">
          {isLoading ? (
            <p className="rounded-xl border border-dashed border-[#f4f4f4] px-3 py-6 text-center text-xs text-ink/40">
              Loading conversations...
            </p>
          ) : sessions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#f4f4f4] px-3 py-6 text-center">
              <p className="text-xs font-medium text-ink/70">
                No conversations yet
              </p>
              <p className="mt-1 text-[11px] leading-5 text-ink/40">
                Start a new chat to save your questions here.
              </p>
            </div>
          ) : (
            <ul className="space-y-1">
              {sessions.map((session) => {
                const active = session.id === activeSessionId

                return (
                  <li key={session.id}>
                    <div
                      className={cx(
                        'group relative rounded-xl transition-colors',
                        active ? 'bg-[#f4f4f4]' : 'hover:bg-[#f4f4f4]',
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => onSelect(session.id)}
                        className="w-full rounded-xl px-3 py-2 pr-9 text-left"
                      >
                        <span className="block truncate text-xs font-medium text-ink/80">
                          {session.title}
                        </span>
                        <span className="mt-0.5 block text-[10px] text-ink/40">
                          {session.message_count}{' '}
                          {session.message_count === 1 ? 'message' : 'messages'}{' '}
                          · {formatDate(session.updated_at)}
                        </span>
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${session.title}`}
                        onClick={(event) => onDelete(session.id, event)}
                        className="absolute right-1.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-ink/30 opacity-0 transition-opacity hover:bg-white hover:text-ink focus:opacity-100 group-hover:opacity-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </aside>
  )
}

export function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [documents, setDocuments] = useState<DocumentItem[]>([])
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null)
  const [input, setInput] = useState('')
  const [historyOpen, setHistoryOpen] = useState(false)
  const [scopeDocumentId, setScopeDocumentId] = useState<string | null>(null)
  const [isLoadingWorkspace, setIsLoadingWorkspace] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    let cancelled = false

    Promise.all([
      listSessions().then(
        (value) => ({ ok: true as const, value }),
        (error: unknown) => ({ ok: false as const, error }),
      ),
      listDocuments({ status: 'ready' }).then(
        (value) => ({ ok: true as const, value }),
        (error: unknown) => ({ ok: false as const, error }),
      ),
    ]).then(([sessionsResult, documentsResult]) => {
      if (cancelled) {
        return
      }

      const loadErrors: string[] = []

      if (sessionsResult.ok) {
        setSessions(sessionsResult.value)
      } else {
        loadErrors.push(
          getApiErrorMessage(
            sessionsResult.error,
            'Unable to load conversations.',
          ),
        )
      }

      if (documentsResult.ok) {
        setDocuments(documentsResult.value.items)
      } else {
        loadErrors.push(
          getApiErrorMessage(
            documentsResult.error,
            'Unable to load documents for chat scoping.',
          ),
        )
      }

      setError(loadErrors.length > 0 ? loadErrors.join(' ') : '')
      setIsLoadingWorkspace(false)
    })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) {
      return
    }

    textarea.style.height = 'auto'
    textarea.style.height = `${textarea.scrollHeight}px`
  }, [input])

  async function handleSelectSession(sessionId: string) {
    if (isSending) {
      return
    }

    setError('')

    try {
      const sessionMessages = await getSessionMessages(sessionId)
      setActiveSessionId(sessionId)
      setMessages(sessionMessages)
      setHistoryOpen(false)
    } catch (loadError: unknown) {
      setError(
        getApiErrorMessage(
          loadError,
          'Unable to load this conversation. Please try again.',
        ),
      )
    }
  }

  function handleNewChat() {
    setActiveSessionId(null)
    setMessages([])
    setInput('')
    setError('')
    setHistoryOpen(false)
  }

  async function handleDeleteSession(
    sessionId: string,
    event: MouseEvent<HTMLButtonElement>,
  ) {
    event.stopPropagation()

    try {
      await deleteSession(sessionId)
      setSessions((current) =>
        current.filter((session) => session.id !== sessionId),
      )

      if (activeSessionId === sessionId) {
        setActiveSessionId(null)
        setMessages([])
        setInput('')
        setError('')
      }
    } catch (deleteError: unknown) {
      setError(
        getApiErrorMessage(
          deleteError,
          'Unable to delete this conversation. Please try again.',
        ),
      )
    }
  }

  async function handleSend() {
    const content = input.trim()

    if (!content || isSending) {
      return
    }

    const tempUserId = `temp-user-${Date.now()}`
    const optimisticUserMessage: ChatMessage = {
      id: tempUserId,
      role: 'user',
      content,
      created_at: new Date().toISOString(),
    }

    setMessages((current) => [...current, optimisticUserMessage])
    setInput('')
    setError('')
    setIsSending(true)

    try {
      const response = await askQuestion({
        question: content,
        session_id: activeSessionId,
        document_ids: scopeDocumentId ? [scopeDocumentId] : null,
      })

      setMessages((current) => [
        ...current.filter((message) => message.id !== tempUserId),
        response.user_message,
        response.assistant_message,
      ])

      const nextSessionId = String(response.session_id)

      if (nextSessionId !== activeSessionId) {
        setActiveSessionId(nextSessionId)
      }

      void listSessions()
        .then((refreshedSessions) => setSessions(refreshedSessions))
        .catch(() => undefined)
    } catch (sendError: unknown) {
      setError(
        getApiErrorMessage(
          sendError,
          'Unable to send your message. Please try again.',
        ),
      )
    } finally {
      setIsSending(false)
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      void handleSend()
    }
  }

  function handlePromptSelect(prompt: string) {
    setInput(prompt)
    setError('')
    textareaRef.current?.focus()
  }

  const activeSession = sessions.find(
    (session) => session.id === activeSessionId,
  )
  const activeDocument = documents.find(
    (document) => document.id === scopeDocumentId,
  )

  return (
    <div className="flex h-[calc(100dvh-12rem)] min-h-[560px] flex-col overflow-hidden rounded-3xl border border-black/5 bg-white">
      <div className="flex min-h-0 flex-1">
        {historyOpen ? (
          <button
            type="button"
            aria-label="Close conversation history"
            onClick={() => setHistoryOpen(false)}
            className="fixed inset-0 z-30 bg-black/30 lg:hidden"
          />
        ) : null}

        <div
          className={cx(
            'transition-transform duration-200 lg:static',
            historyOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
          )}
        >
          <ConversationRail
            sessions={sessions}
            activeSessionId={activeSessionId}
            isLoading={isLoadingWorkspace}
            onSelect={handleSelectSession}
            onNewChat={handleNewChat}
            onDelete={handleDeleteSession}
            onClose={() => setHistoryOpen(false)}
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col bg-[#f6f7ed]/50">
          <div className="flex flex-col gap-2 border-b border-black/5 bg-[#f6f7ed] px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setHistoryOpen((value) => !value)}
                aria-label="Toggle conversation history"
                aria-expanded={historyOpen}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink/60 transition-colors hover:bg-white hover:text-ink lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">
                  {activeSession?.title ?? 'New chat'}
                </p>
                <p className="truncate text-[11px] text-ink/40">
                  {activeDocument?.filename ?? 'All documents'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="chat-scope" className="sr-only">
                Chat scope
              </label>
              <select
                id="chat-scope"
                value={scopeDocumentId ?? ''}
                onChange={(event) =>
                  setScopeDocumentId(event.target.value || null)
                }
                disabled={isLoadingWorkspace}
                className="h-8 max-w-[14rem] rounded-full border border-black/5 bg-white px-3 pr-7 text-xs text-ink/70 focus:border-ink/30 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
              >
                <option value="">All documents</option>
                {documents.map((document) => (
                  <option key={document.id} value={document.id}>
                    {document.filename}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto bg-[#f6f7ed]/50 p-4">
            {messages.length === 0 && !isSending ? (
              <div className="flex min-h-full flex-col items-center justify-center rounded-3xl bg-[#f6f7ed] px-6 py-10 text-center">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-ink text-white">
                  <Sparkles className="h-5 w-5" />
                </span>
                <h2 className="mt-4 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                  Ask your knowledge base
                </h2>
                <p className="mt-2 max-w-md text-sm leading-6 text-ink/60">
                  Answers are grounded in your uploaded documents with
                  page-level citations.
                </p>

                <div className="mt-6 grid w-full max-w-2xl gap-2 sm:grid-cols-2">
                  {prompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handlePromptSelect(prompt)}
                      className="rounded-xl border border-black/5 bg-white px-4 py-3 text-left text-sm text-ink/70 transition-colors hover:bg-[#f4f4f4] hover:text-ink"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <MessageList
                messages={messages}
                isSending={isSending}
              />
            )}
          </div>

          <div className="border-t border-black/5 bg-white p-3 sm:p-4">
            {error ? (
              <div
                role="alert"
                className="mx-auto mb-3 max-w-3xl rounded-xl border border-red-500/20 bg-white px-3 py-2 text-xs leading-5 text-red-600"
              >
                {error}
              </div>
            ) : null}

            <div className="mx-auto max-w-3xl">
              <div className="rounded-2xl border border-black/5 bg-white p-2 transition-colors focus-within:border-ink/30">
                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={input}
                  disabled={isSending}
                  onChange={(event) => {
                    setInput(event.target.value)
                    if (error) {
                      setError('')
                    }
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask a question about your documents..."
                  aria-label="Ask a question about your documents"
                  className="max-h-40 w-full resize-none bg-transparent px-2 py-2 text-sm text-ink placeholder:text-ink/40 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                />
                <div className="flex items-center justify-end gap-2 px-1">
                  <span className="mr-auto hidden text-[11px] text-ink/40 sm:block">
                    Enter to send · Shift+Enter for a new line
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleSend()}
                    disabled={isSending || !input.trim()}
                    aria-label="Send message"
                    className="grid h-9 w-9 place-items-center rounded-full bg-ink text-white transition-colors hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}