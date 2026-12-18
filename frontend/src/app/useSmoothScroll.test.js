import { renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useSmoothScroll } from './useSmoothScroll'

const lenis = vi.hoisted(() => ({
  on: vi.fn(),
  off: vi.fn(),
  scrollTo: vi.fn(),
  destroy: vi.fn(),
}))

vi.mock('lenis', () => ({
  default: vi.fn(function Lenis() {
    return lenis
  }),
}))

describe('useSmoothScroll', () => {
  beforeEach(() => vi.clearAllMocks())

  it('only listens for scroll input when snapping is on', () => {
    const { rerender } = renderHook(
      ({ snapToScreens }) => useSmoothScroll('/', { snapToScreens }),
      { initialProps: { snapToScreens: false } },
    )
    expect(lenis.on).not.toHaveBeenCalled()

    rerender({ snapToScreens: true })
    expect(lenis.on).toHaveBeenCalledWith(
      'virtual-scroll',
      expect.any(Function),
    )

    rerender({ snapToScreens: false })
    expect(lenis.off).toHaveBeenCalledWith(
      'virtual-scroll',
      lenis.on.mock.calls[0][1],
    )
  })

  it('scrolls to the top when the page changes', () => {
    const { rerender } = renderHook(
      ({ pathname }) => useSmoothScroll(pathname, { snapToScreens: false }),
      { initialProps: { pathname: '/' } },
    )
    lenis.scrollTo.mockClear()

    rerender({ pathname: '/interior' })

    expect(lenis.scrollTo).toHaveBeenCalledWith(0, { immediate: true })
  })

  it('destroys Lenis on unmount', () => {
    const { unmount } = renderHook(() =>
      useSmoothScroll('/', { snapToScreens: true }),
    )

    unmount()

    expect(lenis.destroy).toHaveBeenCalled()
  })
})
