import { useCallback, useEffect, useState } from 'react'
import { listDocuments } from '../services/documentService'
import { getApiErrorMessage } from '../utils/error'

export const DOCUMENTS_CHANGED_EVENT = 'documents:changed'

interface DocumentStatusCounts {
  ready: number
  processing: number
  failed: number
}

export function useDocumentCounts() {
  const [total, setTotal] = useState(0)
  const [statusCounts, setStatusCounts] = useState<DocumentStatusCounts>({
    ready: 0,
    processing: 0,
    failed: 0,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const refresh = useCallback(() => setReloadKey((value) => value + 1), [])

  useEffect(() => {
    let cancelled = false

    listDocuments()
      .then((response) => {
        if (cancelled) {
          return
        }

        setError('')
        setTotal(response.total)
        setStatusCounts({
          ready: response.items.filter((item) => item.status === 'ready').length,
          processing: response.items.filter(
            (item) => item.status === 'processing',
          ).length,
          failed: response.items.filter((item) => item.status === 'failed').length,
        })
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return
        }

        setError(getApiErrorMessage(error, 'Unable to load document counts.'))
        setTotal(0)
        setStatusCounts({ ready: 0, processing: 0, failed: 0 })
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  useEffect(() => {
    window.addEventListener(DOCUMENTS_CHANGED_EVENT, refresh)
    return () => window.removeEventListener(DOCUMENTS_CHANGED_EVENT, refresh)
  }, [refresh])

  return { total, statusCounts, isLoading, error, refresh }
}