import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { DONATE_URL } from '../../config/links'
import { mockScreenWidth } from '../../test/mockScreenWidth'
import Exterior from './Exterior'

vi.mock('react-google-recaptcha-v3', () => ({
  useGoogleReCaptcha: () => ({ executeRecaptcha: vi.fn() }),
}))

describe('Exterior', () => {
  it('opens the donation page in a new tab', () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null)
    render(<Exterior />)

    fireEvent.click(screen.getByRole('button', { name: 'Donate now' }))

    expect(open).toHaveBeenCalledWith(
      DONATE_URL,
      '_blank',
      'noopener,noreferrer',
    )
  })

  it('opens the contact form', () => {
    render(<Exterior />)

    fireEvent.click(screen.getByRole('button', { name: 'Contact us' }))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('goes to the interior page', () => {
    render(<Exterior />)

    fireEvent.click(screen.getByRole('button', { name: 'View our progress' }))

    expect(window.location.pathname).toBe('/interior')
  })

  it('uses the desktop photo and title on desktop', () => {
    const { container } = render(<Exterior />)

    expect(container.querySelector('.stage-background')).toHaveAttribute(
      'src',
      '/images/backgrounds/exterior-desktop.webp',
    )
    expect(screen.getByRole('heading')).toHaveClass('exterior-title')
  })

  it('uses the mobile photo and title banner on mobile', () => {
    mockScreenWidth(390)
    const { container } = render(<Exterior />)

    expect(container.querySelector('.stage-background')).toHaveAttribute(
      'src',
      '/images/backgrounds/exterior-mobile.webp',
    )
    expect(screen.getByRole('heading')).toHaveClass('exterior-banner')
  })
})
