import { useCallback, useEffect, useState, type DependencyList } from 'react'
import { ApiError } from '../services/api'

/**
 * Runs an API call and tracks loading / error / data.
 * Used by pages to show skeletons, error states and empty states.
 */
export function useApi<T>(fetcher: () => Promise<T>, deps: DependencyList) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(fetcher, deps)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    run()
      .then((result) => { if (!cancelled) setData(result) })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof ApiError ? e.message : 'Veriler yüklenemedi.')
      })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [run, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  return { data, setData, loading, error, reload }
}
