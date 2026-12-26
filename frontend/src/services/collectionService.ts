import { apiClient } from './api'
import type { Collection, CollectionCreate } from '../types'

export async function listCollections(): Promise<Collection[]> {
  const { data } = await apiClient.get<Collection[]>('/collections')
  return data
}

export async function createCollection(
  payload: CollectionCreate,
): Promise<Collection> {
  const { data } = await apiClient.post<Collection>('/collections', payload)
  return data
}

export async function deleteCollection(
  id: number | string,
): Promise<void> {
  await apiClient.delete(`/collections/${id}`)
}