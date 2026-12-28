export interface User {
  id: string
  full_name: string
  email: string
  is_active: boolean
  created_at: string
  provider?: string
}

export interface TokenResponse {
  access_token: string
  token_type: string
  user: User
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  full_name: string
  email: string
  password: string
}

export type DocumentFileType = 'pdf' | 'docx' | 'txt'

export type DocumentStatus = 'pending' | 'processing' | 'ready' | 'failed'

export interface DocumentItem {
  id: string
  filename: string
  file_type: DocumentFileType
  file_size: number
  page_count: number | null
  chunk_count: number
  status: DocumentStatus
  error_message: string | null
  collection_id: string | null
  created_at: string
  updated_at: string
}

export interface DocumentListResponse {
  items: DocumentItem[]
  total: number
}

export interface Collection {
  id: string
  name: string
  description?: string | null
  created_at: string
  document_count: number
}

export interface CollectionCreate {
  name: string
  description?: string | null
}

export interface DocumentSummaryResponse {
  document_id: string
  filename: string
  summary: string
}

export interface ChatCitation {
  document_id: string
  filename: string
  page_number?: number | null
  excerpt: string
  similarity?: number
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  citations?: ChatCitation[] | null
  created_at: string
}

export interface ChatSession {
  id: string
  title: string
  created_at: string
  updated_at: string
  message_count: number
}

export interface ChatAskRequest {
  question: string
  session_id?: number | string | null
  document_ids?: (number | string)[] | null
}

export interface ChatAskResponse {
  session_id: number | string
  user_message: ChatMessage
  assistant_message: ChatMessage
}

export interface ApiErrorResponse {
  message: string
  code?: string
}