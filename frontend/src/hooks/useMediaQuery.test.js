import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { mockScreenWidth } from '../test/mockScreenWidth'
import { useIsMobile, useMediaQuery } from './useMediaQuery'

describe('useMediaQuery', () => {
  it('reports whether the query matches', () => {
    mockScreenWidth(500)

    expect(
      renderHook(() => useMediaQuery('(max-width: 600px)')).result.current,
    ).toBe(true)
    expect(
      renderHook(() => useMediaQuery('(max-width: 400px)')).result.current,
    ).toBe(false)
  })
})

describe('useIsMobile', () => {
  it('is true up to and including 1024px', () => {
    mockScreenWidth(1024)
    expect(renderHook(useIsMobile).result.current).toBe(true)
  })

  it('is false above 1024px', () => {
    mockScreenWidth(1025)
    expect(renderHook(useIsMobile).result.current).toBe(false)
  })
})
