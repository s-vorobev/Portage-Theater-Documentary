import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { mockFetch } from '../test/mockFetch'
import App from './App'

describe('App', () => {
  it('shows the login screen until signed in, then the dashboard', async () => {
    mockFetch({
      '/submissions': { body: { items: [], total: 0, limit: 6, offset: 0 } },
      '/content/main_info': { body: { body: '' } },
    })
    render(<App />)

    fireEvent.change(screen.getByLabelText('Access token'), {
      target: { value: 'secret-token' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Enter' }))

    expect(
      await screen.findByRole('heading', { name: 'Submissions' }),
    ).toBeInTheDocument()
    expect(sessionStorage.getItem('portage-admin-token')).toBe('secret-token')
  })

  it('signs out when the backend rejects the stored token', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    sessionStorage.setItem('portage-admin-token', 'expired-token')
    mockFetch({
      '/submissions': { status: 401, body: { error: 'Unauthorized' } },
      '/content/main_info': { body: { body: '' } },
    })
    render(<App />)

    expect(await screen.findByLabelText('Access token')).toBeInTheDocument()
    expect(sessionStorage.getItem('portage-admin-token')).toBeNull()
  })
})
