import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Button } from '../ui/Button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../ui/Card'
import { cx } from '../ui/cn'
import { Notice, type NoticeTone } from './Notice'
import { Toggle } from './Toggle'
import {
  RESPONSE_STYLES,
  loadAiRagSettings,
  resetAiRagSettings,
  saveAiRagSettings,
  type AiRagSettings,
  type DefaultModel,
} from './aiPreferences'

const MODEL_OPTIONS: Array<{ value: DefaultModel; label: string }> = [
  { value: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
  { value: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' },
]

type RagNotice = {
  tone: NoticeTone
  text: string
} | null

export function AIRagSettings() {
  const [settings, setSettings] =
    useState<AiRagSettings>(loadAiRagSettings)
  const [notice, setNotice] = useState<RagNotice>(null)

  function updateSettings(patch: Partial<AiRagSettings>) {
    const next = { ...settings, ...patch }
    setSettings(next)
    saveAiRagSettings(next)
  }

  function handleReset() {
    const defaults = resetAiRagSettings()
    setSettings(defaults)
    setNotice({
      tone: 'success',
      text: 'AI preferences reset to defaults.',
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI & RAG Preferences</CardTitle>
        <CardDescription>
          Control how RecallAI responds and cites your documents. These
          preferences are stored locally in this browser.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div>
          <p className="mb-2 text-sm font-medium text-ink/70">
            Response style
          </p>
          <div className="flex flex-wrap gap-1 rounded-full border border-[#f4f4f4] bg-white p-1">
            {RESPONSE_STYLES.map((style) => {
              const active = settings.responseStyle === style

              return (
                <button
                  key={style}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateSettings({ responseStyle: style })}
                  className={cx(
                    'h-8 flex-1 rounded-full px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30',
                    active
                      ? 'bg-ink text-white'
                      : 'text-ink/60 hover:bg-[#f4f4f4] hover:text-ink',
                  )}
                >
                  {style}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="default-model"
            className="mb-2 block text-sm font-medium text-ink/70"
          >
            Default model
          </label>
          <select
            id="default-model"
            value={settings.defaultModel}
            onChange={(event) =>
              updateSettings({
                defaultModel: event.target.value as DefaultModel,
              })
            }
            className="h-10 w-full rounded-xl border border-[#f4f4f4] bg-white px-3 text-sm text-ink focus:border-ink/30 focus:outline-none focus:ring-2 focus:ring-ink/10"
          >
            {MODEL_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <Toggle
          checked={settings.citations}
          onChange={(checked) => updateSettings({ citations: checked })}
          label="Always show inline page citations"
          description="Attach source citations to grounded answers."
        />

        <div>
          <div className="flex items-center justify-between gap-4">
            <label
              htmlFor="retrieval-depth"
              className="text-sm font-medium text-ink/70"
            >
              Retrieval depth (Top-K)
            </label>
            <span className="rounded-full bg-[#f4f4f4] px-2 py-1 text-xs font-medium text-ink">
              {settings.topK} chunks
            </span>
          </div>
          <input
            id="retrieval-depth"
            type="range"
            min={3}
            max={10}
            step={1}
            value={settings.topK}
            onChange={(event) =>
              updateSettings({ topK: Number(event.target.value) })
            }
            aria-describedby="retrieval-depth-help"
            className="mt-3 h-1.5 w-full cursor-pointer accent-ink"
          />
          <p
            id="retrieval-depth-help"
            className="mt-2 text-xs leading-5 text-ink/50"
          >
            Higher values include more chunks in each answer's context.
          </p>
        </div>

        <div className="flex flex-col gap-3 border-t border-black/5 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-ink/40">
            Stored locally under `recallai_settings`.
          </p>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to Defaults
          </Button>
        </div>

        {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}
      </CardContent>
    </Card>
  )
}