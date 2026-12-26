import { apiClient } from './api'
import type {
  DocumentItem,
  DocumentListResponse,
  DocumentSummaryResponse,
} from '../types'

export interface DocumentListParams {
  search?: string
  file_type?: string
  status?: string
  collection_id?: string | number
}

export async function uploadDocument(
  file: File,
  collectionId?: string | number,
): Promise<DocumentItem> {
  const formData = new FormData()
  formData.append('file', file)

  if (collectionId !== undefined) {
    formData.append('collection_id', String(collectionId))
  }

  const { data } = await apiClient.post<DocumentItem>(
    '/documents/upload',
    formData,
  )
  return data
}

export async function listDocuments(
  params?: DocumentListParams,
): Promise<DocumentListResponse> {
  const { data } = await apiClient.get<DocumentListResponse>(
    '/documents',
    { params },
  )
  return data
}

export async function getDocument(
  id: string | number,
): Promise<DocumentItem> {
  const { data } = await apiClient.get<DocumentItem>(`/documents/${id}`)
  return data
}

export async function deleteDocument(id: string | number): Promise<void> {
  await apiClient.delete(`/documents/${id}`)
}

export async function summarizeDocument(
  id: string | number,
): Promise<DocumentSummaryResponse> {
  const { data } = await apiClient.post<DocumentSummaryResponse>(
    `/documents/${id}/summarize`,
  )
  return data
}