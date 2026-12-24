export interface User {
  id: string
  full_name: string
  email: string
  is_active: boolean
  created_at: string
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
  page_count?: number
  chunk_count?: number
  status: DocumentStatus
  collection_id?: string
  uploaded_at: string
}

export interface Collection {
  id: string
  name: string
  description?: string
  document_count: number
  created_at: string
}

export interface ChatCitation {
  document_id: string
  filename: string
  page_number?: number
  excerpt: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  citations?: ChatCitation[]
  created_at: string
}

export interface ChatSession {
  id: string
  title: string
  updated_at: string
  message_count: number
}

export interface ApiErrorResponse {
  message: string
  code?: string
}