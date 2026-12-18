import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { mockFetch } from '../../test/mockFetch'
import Login from './Login'

function submitToken(token) {
  fireEvent.change(screen.getByLabelText('Access token'), {
    target: { value: token },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Enter' }))
}

describe('Login', () => {
  it('signs in with a token the backend accepts', async () => {
    mockFetch({ '/submissions': { body: { items: [] } } })
    const onSignIn = vi.fn()
    render(<Login onSignIn={onSignIn} />)

    submitToken('  secret-token  ')

    await vi.waitFor(() =>
      expect(onSignIn).toHaveBeenCalledWith('secret-token'),
    )
  })

  it('explains a wrong token', async () => {
    mockFetch({ '/submissions': { status: 401 } })
    render(<Login onSignIn={vi.fn()} />)

    submitToken('wrong')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Incorrect token',
    )
  })

  it('reports other failures generically', async () => {
    mockFetch({ '/submissions': { status: 500 } })
    render(<Login onSignIn={vi.fn()} />)

    submitToken('secret-token')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Something went wrong',
    )
  })
})
