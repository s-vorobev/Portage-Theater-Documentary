import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { navigate, usePathname } from './router'

describe('usePathname', () => {
  it('returns the current path', () => {
    window.history.replaceState(null, '', '/interior')
    expect(renderHook(usePathname).result.current).toBe('/interior')
  })

  it('ignores trailing slashes', () => {
    window.history.replaceState(null, '', '/interior/')
    expect(renderHook(usePathname).result.current).toBe('/interior')
  })

  it('keeps the root path as "/"', () => {
    expect(renderHook(usePathname).result.current).toBe('/')
  })

  it('updates on back/forward navigation', () => {
    const { result } = renderHook(usePathname)

    act(() => {
      window.history.pushState(null, '', '/interior')
      window.dispatchEvent(new PopStateEvent('popstate'))
    })

    expect(result.current).toBe('/interior')
  })
})

describe('navigate', () => {
  it('pushes the path and re-renders subscribers', () => {
    const { result } = renderHook(usePathname)
    const historyLength = window.history.length

    act(() => navigate('/interior'))

    expect(result.current).toBe('/interior')
    expect(window.location.pathname).toBe('/interior')
    expect(window.history.length).toBe(historyLength + 1)
  })

  it('does not add a history entry for the current path', () => {
    const historyLength = window.history.length

    navigate('/')

    expect(window.history.length).toBe(historyLength)
  })
})
