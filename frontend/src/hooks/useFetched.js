import { useEffect, useState } from 'react'

const LOADING = { data: null, error: null }

// Calls `fetcher(arg, { signal })` on mount and whenever `arg` changes.
// Returns { data, error }: both null while loading, then one of them is set.
// The request is aborted if the component unmounts or `arg` changes first.
//
// `fetcher` must be stable, e.g. a function defined at module level.
export function useFetched(fetcher, arg) {
  // Each result remembers which `arg` it belongs to, so a result for an old
  // `arg` reads as loading until the new one arrives.
  const [result, setResult] = useState({ arg, ...LOADING })

  useEffect(() => {
    const controller = new AbortController()

    fetcher(arg, { signal: controller.signal })
      .then((data) => setResult({ arg, data, error: null }))
      .catch((error) => {
        if (error.name === 'AbortError') return
        console.error(error)
        setResult({ arg, data: null, error })
      })

    return () => controller.abort()
  }, [fetcher, arg])

  if (result.arg !== arg) return LOADING
  return { data: result.data, error: result.error }
}
