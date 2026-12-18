import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { createAdminApi } from '../../lib/api'
import { makeSubmission, mockFetch } from '../../test/mockFetch'
import SubmissionsPanel from './SubmissionsPanel'

const api = createAdminApi('secret-token', { onUnauthorized: vi.fn() })

// Serves `total` submissions, named "Person 1", "Person 2"... newest first.
function serveSubmissions(total) {
  return mockFetch({
    '/submissions': (url) => {
      const params = new URLSearchParams(url.split('?')[1])
      const limit = Number(params.get('limit'))
      const offset = Number(params.get('offset'))
      const count = Math.max(0, Math.min(limit, total - offset))
      const items = Array.from({ length: count }, (_, i) =>
        makeSubmission({ firstName: 'Person', lastName: `${offset + i + 1}` }),
      )
      return { body: { items, total, limit, offset } }
    },
  })
}

describe('SubmissionsPanel', () => {
  it('shows the first page and the total', async () => {
    serveSubmissions(14)
    render(<SubmissionsPanel api={api} />)

    expect(await screen.findByText('Person 1')).toBeInTheDocument()
    expect(screen.getByText('Person 6')).toBeInTheDocument()
    expect(screen.queryByText('Person 7')).not.toBeInTheDocument()
    expect(screen.getByText('14 total')).toBeInTheDocument()
  })

  it('loads other pages from the server', async () => {
    const fetch = serveSubmissions(14)
    render(<SubmissionsPanel api={api} />)
    await screen.findByText('Person 1')

    fireEvent.click(screen.getByRole('button', { name: '3' }))

    expect(await screen.findByText('Person 13')).toBeInTheDocument()
    expect(fetch.mock.calls.at(-1)[0]).toMatch(/limit=6&offset=12$/)
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled()
  })

  it('shows contact details, the message and attached files', async () => {
    mockFetch({
      '/submissions': {
        body: {
          items: [
            makeSubmission({
              phone: '3125550100',
              files: [
                { originalFilename: 'marquee.jpg', generatedFilename: 'a.jpg' },
              ],
            }),
          ],
          total: 1,
        },
      },
    })
    render(<SubmissionsPanel api={api} />)

    expect(await screen.findByText('ada@example.com')).toHaveAttribute(
      'href',
      'mailto:ada@example.com',
    )
    expect(screen.getByText('3125550100')).toBeInTheDocument()
    expect(
      screen.getByText('I have photos of the theater.'),
    ).toBeInTheDocument()
    expect(screen.getByText('marquee.jpg')).toBeInTheDocument()
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })

  it('says when there are no submissions', async () => {
    serveSubmissions(0)
    render(<SubmissionsPanel api={api} />)

    expect(await screen.findByText('No submissions yet.')).toBeInTheDocument()
  })

  it('reports a failed load', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    mockFetch({ '/submissions': { status: 500 } })
    render(<SubmissionsPanel api={api} />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not load submissions.',
    )
  })
})
