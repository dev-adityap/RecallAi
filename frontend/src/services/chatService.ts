import { apiClient } from './api'
import type {
  ChatAskRequest,
  ChatAskResponse,
  ChatMessage,
  ChatSession,
} from '../types'

function sortMessages(messages: ChatMessage[]): ChatMessage[] {
  return [...messages].sort((a, b) => {
    const timeDifference =
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime()

    if (timeDifference !== 0) {
      return timeDifference
    }

    if (a.role === b.role) {
      return 0
    }

    return a.role === 'user' ? -1 : 1
  })
}

export async function askQuestion(
  payload: ChatAskRequest,
): Promise<ChatAskResponse> {
  const { data } = await apiClient.post<ChatAskResponse>('/chat', payload)
  return data
}

export async function listSessions(): Promise<ChatSession[]> {
  const { data } = await apiClient.get<ChatSession[]>('/chat/sessions')
  return data
}

export async function getSessionMessages(
  sessionId: number | string,
): Promise<ChatMessage[]> {
  const { data } = await apiClient.get<ChatMessage[]>(
    `/chat/sessions/${sessionId}/messages`,
  )
  return sortMessages(data)
}

export async function deleteSession(
  sessionId: number | string,
): Promise<void> {
  await apiClient.delete(`/chat/sessions/${sessionId}`)
}