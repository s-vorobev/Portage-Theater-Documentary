import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { createAdminApi } from '../../lib/api'
import { mockFetch } from '../../test/mockFetch'
import ContentPanel from './ContentPanel'

const api = createAdminApi('secret-token', { onUnauthorized: vi.fn() })

describe('ContentPanel', () => {
  it('loads the published content into the editor', async () => {
    mockFetch({
      '/content/main_info': { body: { body: '<p>Opened in 1920</p>' } },
    })
    render(<ContentPanel api={api} />)

    expect(await screen.findByText('Opened in 1920')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
  })

  it('starts empty, without an error, when nothing is published yet', async () => {
    const fetch = mockFetch({})
    render(<ContentPanel api={api} />)

    await vi.waitFor(() => expect(fetch).toHaveBeenCalled())
    await vi.waitFor(() =>
      expect(screen.getByRole('button', { name: 'Reset' })).toBeEnabled(),
    )
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('reports a failed load', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    mockFetch({ '/content/main_info': { status: 500 } })
    render(<ContentPanel api={api} />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not load content.',
    )
  })

  it('opens one toolbar menu at a time and closes it on an outside click', async () => {
    mockFetch({ '/content/main_info': { body: { body: '<p>Text</p>' } } })
    render(<ContentPanel api={api} />)
    await screen.findByText('Text')

    fireEvent.click(screen.getByRole('button', { name: 'Font size' }))
    expect(screen.getByRole('menuitem', { name: '12 pt' })).toBeInTheDocument()

    fireEvent.mouseDown(screen.getByRole('button', { name: 'Font' }))
    fireEvent.click(screen.getByRole('button', { name: 'Font' }))
    expect(
      screen.queryByRole('menuitem', { name: '12 pt' }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('menuitem', { name: 'Georgia' }),
    ).toBeInTheDocument()

    fireEvent.mouseDown(document.body)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })
})
