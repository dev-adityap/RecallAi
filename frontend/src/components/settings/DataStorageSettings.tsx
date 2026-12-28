import { useState } from 'react'
import { Download, Trash2 } from 'lucide-react'
import { useDocumentCounts } from '../../hooks/useDocumentCounts'
import {
  deleteSession,
  getSessionMessages,
  listSessions,
} from '../../services/chatService'
import { getApiErrorMessage } from '../../utils/error'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../ui/Card'
import { ConfirmModal } from './ConfirmModal'
import { Notice, type NoticeTone } from './Notice'

type DangerAction = 'delete-chat' | 'delete-account' | null

type DataNotice = {
  tone: NoticeTone
  text: string
} | null

export function DataStorageSettings() {
  const { total, statusCounts, isLoading, error, refresh } =
    useDocumentCounts()
  const [notice, setNotice] = useState<DataNotice>(null)
  const [isExporting, setIsExporting] = useState(false)
  const [dangerAction, setDangerAction] = useState<DangerAction>(null)

  async function handleExport() {
    setIsExporting(true)
    setNotice(null)

    try {
      const sessions = await listSessions()

      if (sessions.length === 0) {
        setNotice({
          tone: 'info',
          text: 'There is no chat history to export yet.',
        })
        return
      }

      const sessionsWithMessages = await Promise.all(
        sessions.map(async (session) => ({
          ...session,
          messages: await getSessionMessages(session.id),
        })),
      )

      const payload = {
        exportedAt: new Date().toISOString(),
        sessions: sessionsWithMessages,
      }
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')

      anchor.href = url
      anchor.download = `recallai-chat-history-${new Date()
        .toISOString()
        .slice(0, 10)}.json`
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      URL.revokeObjectURL(url)

      setNotice({
        tone: 'success',
        text: 'Chat history exported as JSON.',
      })
    } catch (exportError: unknown) {
      setNotice({
        tone: 'error',
        text: getApiErrorMessage(
          exportError,
          'Unable to export chat history.',
        ),
      })
    } finally {
      setIsExporting(false)
    }
  }

  async function handleDeleteChatHistory() {
    const sessions = await listSessions()

    if (sessions.length === 0) {
      setNotice({
        tone: 'info',
        text: 'There is no chat history to delete.',
      })
      return
    }

    await Promise.all(sessions.map((session) => deleteSession(session.id)))
    setNotice({
      tone: 'success',
      text: 'All chat history deleted.',
    })
  }

  async function handleConfirmDanger() {
    if (!dangerAction) {
      return
    }

    try {
      if (dangerAction === 'delete-chat') {
        await handleDeleteChatHistory()
      } else {
        setNotice({
          tone: 'info',
          text: 'Account deletion is not connected to the backend yet. No changes were made.',
        })
      }
    } catch (dangerError: unknown) {
      setNotice({
        tone: 'error',
        text: getApiErrorMessage(
          dangerError,
          'Unable to update your data. Please try again.',
        ),
      })
    } finally {
      setDangerAction(null)
    }
  }

  const isDeleteChat = dangerAction === 'delete-chat'

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Storage overview</CardTitle>
          <CardDescription>
            Documents currently indexed in your knowledge base.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-3xl font-semibold tracking-tight text-ink">
                {isLoading || error ? '—' : total}
              </p>
              <p className="mt-1 text-xs text-ink/50">Total documents</p>
            </div>
            <Badge variant="soft">
              {isLoading
                ? 'Loading'
                : error
                  ? 'Unavailable'
                  : `${statusCounts.ready} ready`}
            </Badge>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'Ready', value: statusCounts.ready },
              { label: 'Processing', value: statusCounts.processing },
              { label: 'Failed', value: statusCounts.failed },
            ].map((status) => (
              <div
                key={status.label}
                className="rounded-xl border border-black/5 bg-[#f6f7ed] px-3 py-2"
              >
                <p className="text-lg font-semibold text-ink">
                  {isLoading || error ? '—' : status.value}
                </p>
                <p className="text-[11px] text-ink/50">{status.label}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-[#f6f7ed] p-3">
            <p className="text-xs font-medium text-ink/60">
              Supported formats
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {['PDF', 'DOCX', 'TXT'].map((format) => (
                <span
                  key={format}
                  className="rounded-full border border-black/5 bg-white px-2.5 py-1 text-[11px] font-medium text-ink/70"
                >
                  {format}
                </span>
              ))}
            </div>
          </div>

          {error ? (
            <div className="flex flex-col gap-3 rounded-xl border border-red-500/20 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-5 text-red-600">{error}</p>
              <Button
                variant="secondary"
                size="sm"
                onClick={refresh}
              >
                Retry
              </Button>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Export chat history</CardTitle>
          <CardDescription>
            Download a JSON archive of your conversations, messages, and
            citations.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-ink/50">
            Export includes every chat session available to your account.
          </p>
          <Button
            variant="secondary"
            onClick={handleExport}
            disabled={isExporting}
          >
            <Download className="h-4 w-4" />
            {isExporting ? 'Exporting...' : 'Export Chat History (JSON)'}
          </Button>
        </CardContent>
      </Card>

      {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}

      <Card className="border-red-500/20">
        <CardHeader>
          <CardTitle className="text-red-600">Danger Zone</CardTitle>
          <CardDescription>
            Permanently remove chat history or delete your account and
            knowledge base.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-col gap-3 rounded-xl border border-red-500/20 bg-[#f6f7ed] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-ink">
                Delete all chat history
              </p>
              <p className="mt-1 text-xs leading-5 text-ink/50">
                Removes every chat session and message from your account.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDangerAction('delete-chat')}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-white px-4 text-sm font-semibold text-red-600 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/30"
            >
              <Trash2 className="h-4 w-4" />
              Delete Chat History
            </button>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-red-500/20 bg-[#f6f7ed] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-ink">Delete account</p>
              <p className="mt-1 text-xs leading-5 text-ink/50">
                This cannot be undone and removes your documents and data.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDangerAction('delete-account')}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-white px-4 text-sm font-semibold text-red-600 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/30"
            >
              <Trash2 className="h-4 w-4" />
              Delete Account
            </button>
          </div>
        </CardContent>
      </Card>

      <ConfirmModal
        open={dangerAction !== null}
        title={
          isDeleteChat
            ? 'Delete all chat history?'
            : 'Delete account?'
        }
        description={
          isDeleteChat
            ? 'This will permanently remove every chat session and message. This cannot be undone.'
            : 'This will permanently delete your account, documents, and knowledge base. This cannot be undone.'
        }
        confirmLabel={isDeleteChat ? 'Delete chat history' : 'Delete account'}
        destructive
        onConfirm={handleConfirmDanger}
        onCancel={() => setDangerAction(null)}
      />
    </div>
  )
}