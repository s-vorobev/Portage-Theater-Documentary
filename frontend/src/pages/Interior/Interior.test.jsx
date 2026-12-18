import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockScreenWidth } from '../../test/mockScreenWidth'
import Interior from './Interior'

describe('Interior', () => {
  beforeEach(() => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ url: 'https://bucket/video.mp4' })),
    )
    // jsdom doesn't implement media playback.
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
    vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {})
  })

  it('goes back to the home page', () => {
    window.history.replaceState(null, '', '/interior')
    render(<Interior />)

    fireEvent.click(screen.getByRole('button', { name: 'Back' }))

    expect(window.location.pathname).toBe('/')
  })

  it('plays the desktop footage on the theater screen', async () => {
    const { container } = render(<Interior />)

    expect(container.querySelector('.stage-item .footage')).toBeInTheDocument()
    await vi.waitFor(() =>
      expect(container.querySelector('video')).toHaveAttribute(
        'src',
        'https://bucket/video.mp4',
      ),
    )
    expect(fetch.mock.calls[0][0]).toMatch(/\/media\/footage$/)
  })

  it('plays the mobile footage full screen on mobile', () => {
    mockScreenWidth(390)
    const { container } = render(<Interior />)

    expect(container.querySelector('.stage')).not.toBeInTheDocument()
    expect(
      container.querySelector('.interior-fullscreen .footage'),
    ).toBeInTheDocument()
    expect(fetch.mock.calls[0][0]).toMatch(/\/media\/footage-mobile$/)
  })
})
