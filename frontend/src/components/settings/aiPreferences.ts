export type ResponseStyle = 'Concise' | 'Balanced' | 'Detailed'

export type DefaultModel = 'gemini-2.5-flash' | 'gemini-2.5-pro'

export interface AiRagSettings {
  responseStyle: ResponseStyle
  defaultModel: DefaultModel
  citations: boolean
  topK: number
}

export const AI_RAG_SETTINGS_STORAGE_KEY = 'recallai_settings'

export const DEFAULT_AI_RAG_SETTINGS: AiRagSettings = {
  responseStyle: 'Balanced',
  defaultModel: 'gemini-2.5-flash',
  citations: true,
  topK: 5,
}

export const RESPONSE_STYLES: ResponseStyle[] = [
  'Concise',
  'Balanced',
  'Detailed',
]

const DEFAULT_MODELS: DefaultModel[] = [
  'gemini-2.5-flash',
  'gemini-2.5-pro',
]

function isResponseStyle(value: unknown): value is ResponseStyle {
  return (
    typeof value === 'string' &&
    RESPONSE_STYLES.includes(value as ResponseStyle)
  )
}

function isDefaultModel(value: unknown): value is DefaultModel {
  return (
    typeof value === 'string' &&
    DEFAULT_MODELS.includes(value as DefaultModel)
  )
}

export function loadAiRagSettings(): AiRagSettings {
  if (typeof window === 'undefined') {
    return DEFAULT_AI_RAG_SETTINGS
  }

  try {
    const raw = window.localStorage.getItem(AI_RAG_SETTINGS_STORAGE_KEY)

    if (!raw) {
      return DEFAULT_AI_RAG_SETTINGS
    }

    const parsed: unknown = JSON.parse(raw)

    if (!parsed || typeof parsed !== 'object') {
      return DEFAULT_AI_RAG_SETTINGS
    }

    const value = parsed as Partial<AiRagSettings>

    return {
      responseStyle: isResponseStyle(value.responseStyle)
        ? value.responseStyle
        : DEFAULT_AI_RAG_SETTINGS.responseStyle,
      defaultModel: isDefaultModel(value.defaultModel)
        ? value.defaultModel
        : DEFAULT_AI_RAG_SETTINGS.defaultModel,
      citations:
        typeof value.citations === 'boolean'
          ? value.citations
          : DEFAULT_AI_RAG_SETTINGS.citations,
      topK:
        typeof value.topK === 'number' &&
        Number.isInteger(value.topK) &&
        value.topK >= 3 &&
        value.topK <= 10
          ? value.topK
          : DEFAULT_AI_RAG_SETTINGS.topK,
    }
  } catch {
    return DEFAULT_AI_RAG_SETTINGS
  }
}

export function saveAiRagSettings(
  settings: AiRagSettings,
): void {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(
      AI_RAG_SETTINGS_STORAGE_KEY,
      JSON.stringify(settings),
    )
  } catch {
    return
  }
}

export function resetAiRagSettings(): AiRagSettings {
  const defaults = { ...DEFAULT_AI_RAG_SETTINGS }
  saveAiRagSettings(defaults)
  return defaults
}