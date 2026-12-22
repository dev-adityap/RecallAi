import { Menu, Plus, Send, Sparkles, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { cx } from '../components/ui/cn'
import type { ChatMessage, ChatSession } from '../types'

const prompts = [
  'Summarize my latest uploaded document',
  'Explain a concept from my notes in simple language',
  'Compare two uploaded documents',
  'Find key takeaways and action items',
]

const conversations: ChatSession[] = []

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
        <p>{message.content}</p>

        {!isUser && message.citations && message.citations.length > 0 ? (
          <div className="mt-3 border-t border-black/5 pt-3">
            <p className="text-[10px] font-medium uppercase tracking-wider text-ink/40">
              Source citations
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {message.citations.map((citation) => (
                <Link
                  key={`${citation.document_id}-${citation.page_number ?? 'none'}`}
                  to={`/documents/${citation.document_id}`}
                  className="rounded-full border border-black/5 bg-[#f6f7ed] px-2 py-1 text-[11px] text-ink/70 transition-colors hover:bg-[#f4f4f4] hover:text-ink"
                >
                  {citation.filename}
                  {citation.page_number !== undefined
                    ? ` · p. ${citation.page_number}`
                    : ''}
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function MessageList({ messages }: { messages: ChatMessage[] }) {
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages])

  return (
    <div className="space-y-4">
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} />
      ))}
      <div ref={endRef} />
    </div>
  )
}

export function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [notice, setNotice] = useState('')
  const [historyOpen, setHistoryOpen] = useState(false)
  const [scope, setScope] = useState('all')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) {
      return
    }

    textarea.style.height = 'auto'
    textarea.style.height = `${textarea.scrollHeight}px`
  }, [input])

  function handleSend() {
    const content = input.trim()

    if (!content) {
      return
    }

    const message: ChatMessage = {
      id: `message-${Date.now()}`,
      role: 'user',
      content,
      created_at: new Date().toISOString(),
    }

    setMessages((current) => [...current, message])
    setInput('')
    setNotice(
      'RAG retrieval and Gemini API (POST /api/v1/chat) will connect in Phase 3. No AI answer or citations were generated.',
    )
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      handleSend()
    }
  }

  function handlePromptSelect(prompt: string) {
    setInput(prompt)
    setNotice('')
    textareaRef.current?.focus()
  }

  function handleNewChat() {
    setMessages([])
    setInput('')
    setNotice('')
    setHistoryOpen(false)
  }

  return (
    <div className="flex h-[calc(100dvh-12rem)] min-h-[560px] flex-col overflow-hidden rounded-3xl border border-black/5 bg-white">
      <div className="flex min-h-0 flex-1">
        {historyOpen ? (
          <button
            type="button"
            onClick={() => setHistoryOpen(false)}
            aria-label="Close conversation history"
            className="fixed inset-0 z-30 bg-black/30 lg:hidden"
          />
        ) : null}

        <aside
          className={cx(
            'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-black/5 bg-white transition-transform duration-200 lg:static lg:z-auto lg:h-full lg:translate-x-0',
            historyOpen ? 'translate-x-0' : '-translate-x-full',
          )}
          aria-label="Conversation history"
        >
          <div className="flex h-16 items-center justify-between border-b border-black/5 px-4">
            <p className="text-sm font-semibold text-ink">Recents</p>
            <button
              type="button"
              onClick={() => setHistoryOpen(false)}
              aria-label="Close conversation history"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink/50 transition-colors hover:bg-[#f4f4f4] hover:text-ink lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            <button
              type="button"
              onClick={handleNewChat}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#333333]"
            >
              <Plus className="h-4 w-4" />
              + New chat
            </button>

            <div className="mt-3">
              {conversations.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#f4f4f4] px-3 py-6 text-center">
                  <p className="text-xs font-medium text-ink/70">
                    No conversations yet
                  </p>
                  <p className="mt-1 text-[11px] leading-5 text-ink/40">
                    History will appear here once chats are connected.
                  </p>
                </div>
              ) : (
                <ul className="space-y-1">
                  {conversations.map((session) => (
                    <li key={session.id}>
                      <button
                        type="button"
                        className="w-full rounded-xl px-3 py-2 text-left transition-colors hover:bg-[#f4f4f4]"
                      >
                        <span className="block truncate text-xs font-medium text-ink/70">
                          {session.title}
                        </span>
                        <span className="mt-0.5 block text-[10px] text-ink/40">
                          {session.message_count} messages
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </aside>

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
                <p className="truncate text-sm font-semibold text-ink">New chat</p>
                <p className="truncate text-[11px] text-ink/40">All documents</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={scope}
                onChange={(event) => setScope(event.target.value)}
                aria-label="Chat scope"
                className="h-8 max-w-[14rem] rounded-full border border-black/5 bg-white px-3 pr-7 text-xs text-ink/70 focus:border-ink/30 focus:outline-none"
              >
                <option value="all">All documents</option>
                <option value="general">General / Uncategorized</option>
              </select>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto bg-[#f6f7ed]/50 p-4">
            {messages.length === 0 ? (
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
              <MessageList messages={messages} />
            )}
          </div>

          <div className="border-t border-black/5 bg-white p-3 sm:p-4">
            <div className="mx-auto max-w-3xl">
              <div className="rounded-2xl border border-black/5 bg-white p-2 transition-colors focus-within:border-ink/30">
                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={input}
                  onChange={(event) => {
                    setInput(event.target.value)
                    if (notice) {
                      setNotice('')
                    }
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask a question about your documents..."
                  aria-label="Ask a question about your documents"
                  className="max-h-40 w-full resize-none bg-transparent px-2 py-2 text-sm text-ink placeholder:text-ink/40 focus:outline-none"
                />
                <div className="flex items-center justify-end gap-2 px-1">
                  <span className="mr-auto hidden text-[11px] text-ink/40 sm:block">
                    Enter to send · Shift+Enter for a new line
                  </span>
                  <button
                    type="button"
                    onClick={handleSend}
                    disabled={!input.trim()}
                    aria-label="Send message"
                    className="grid h-9 w-9 place-items-center rounded-full bg-ink text-white transition-colors hover:bg-[#333333] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {notice ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-2 rounded-xl border border-black/5 bg-[#f6f7ed] px-3 py-2 text-xs leading-5 text-ink/70"
                >
                  {notice}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}