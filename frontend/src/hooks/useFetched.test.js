import { renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useFetched } from './useFetched'

describe('useFetched', () => {
  it('is loading, then returns the data', async () => {
    const fetcher = vi.fn().mockResolvedValue('hello')
    const { result } = renderHook(() => useFetched(fetcher, 'greeting'))

    expect(result.current).toEqual({ data: null, error: null })
    await waitFor(() => expect(result.current.data).toBe('hello'))
    expect(fetcher).toHaveBeenCalledWith('greeting', {
      signal: expect.any(AbortSignal),
    })
  })

  it('returns the error when the fetch fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const failure = new Error('offline')
    const fetcher = vi.fn().mockRejectedValue(failure)

    const { result } = renderHook(() => useFetched(fetcher, 'greeting'))

    await waitFor(() => expect(result.current.error).toBe(failure))
    expect(result.current.data).toBeNull()
  })

  it('goes back to loading when the argument changes', async () => {
    const fetcher = vi.fn((arg) => Promise.resolve(`data for ${arg}`))
    const { result, rerender } = renderHook(
      ({ arg }) => useFetched(fetcher, arg),
      { initialProps: { arg: 'a' } },
    )
    await waitFor(() => expect(result.current.data).toBe('data for a'))

    rerender({ arg: 'b' })

    expect(result.current.data).toBeNull()
    await waitFor(() => expect(result.current.data).toBe('data for b'))
  })

  it('aborts the request on unmount', () => {
    const fetcher = vi.fn(() => new Promise(() => {}))
    const { unmount } = renderHook(() => useFetched(fetcher, 'greeting'))

    unmount()

    expect(fetcher.mock.calls[0][1].signal.aborted).toBe(true)
  })
})
