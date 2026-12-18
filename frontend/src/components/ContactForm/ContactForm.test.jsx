import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ContactForm from './ContactForm'

const executeRecaptcha = vi.fn()

vi.mock('react-google-recaptcha-v3', () => ({
  useGoogleReCaptcha: () => ({ executeRecaptcha }),
}))

function fillRequiredFields() {
  const type = (label, value) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } })

  type('First name', ' Ada ')
  type('Last name', 'Lovelace')
  type('Email', 'ada@example.com')
  type('Message', 'I have old photos of the theater.')
}

describe('ContactForm', () => {
  beforeEach(() => {
    executeRecaptcha.mockResolvedValue('recaptcha-token')
  })

  it('renders nothing while closed', () => {
    render(<ContactForm isOpen={false} onClose={() => {}} />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows the reCAPTCHA badge only while open', () => {
    const { rerender } = render(<ContactForm isOpen onClose={() => {}} />)
    expect(document.body).toHaveClass('contact-form-open')

    rerender(<ContactForm isOpen={false} onClose={() => {}} />)
    expect(document.body).not.toHaveClass('contact-form-open')
  })

  it('closes on Escape, the close button and the backdrop', () => {
    const onClose = vi.fn()
    render(<ContactForm isOpen onClose={onClose} />)

    fireEvent.keyDown(document, { key: 'Escape' })
    fireEvent.click(screen.getByRole('button', { name: 'Close form' }))
    fireEvent.click(screen.getByRole('dialog').parentElement)
    fireEvent.click(screen.getByRole('dialog'))

    expect(onClose).toHaveBeenCalledTimes(3)
  })

  it('enables submit only once the required fields are filled', () => {
    render(<ContactForm isOpen onClose={() => {}} />)
    const submit = screen.getByRole('button', { name: 'Submit' })

    expect(submit).toBeDisabled()
    fillRequiredFields()
    expect(submit).toBeEnabled()
  })

  it('submits the trimmed fields and shows the thank-you message', async () => {
    const fetch = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(
        new Response(JSON.stringify({ id: 1 }), { status: 201 }),
      )
    render(<ContactForm isOpen onClose={() => {}} />)

    fillRequiredFields()
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }))

    expect(await screen.findByText('Thank you!')).toBeInTheDocument()
    const [url, options] = fetch.mock.calls[0]
    expect(url).toMatch(/\/api\/v1\/submissions$/)
    expect(options.headers['X-Recaptcha-Token']).toBe('recaptcha-token')
    expect(options.body.get('firstName')).toBe('Ada')
    expect(options.body.get('phone')).toBe('')
  })

  it('shows the server error and keeps the form when submitting fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ error: 'Email is invalid.' }), {
        status: 400,
      }),
    )
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<ContactForm isOpen onClose={() => {}} />)

    fillRequiredFields()
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Email is invalid.',
    )
    expect(screen.getByLabelText('First name')).toHaveValue(' Ada ')
  })

  it('reports skipped files', () => {
    render(<ContactForm isOpen onClose={() => {}} />)
    const file = new File(['x'], 'notes.txt', { type: 'text/plain' })

    fireEvent.change(screen.getByLabelText(/Photos/), {
      target: { files: [file] },
    })

    expect(screen.getByText(/1 file\(s\) skipped/)).toBeInTheDocument()
  })
})
