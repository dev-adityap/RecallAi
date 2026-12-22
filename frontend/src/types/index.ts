export interface User {
  id: string
  name: string
  email: string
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