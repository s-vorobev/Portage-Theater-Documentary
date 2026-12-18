import { describe, expect, it, vi } from 'vitest'
import { ApiError, createSubmission, getContent, getMediaUrl } from './api'

function mockFetch(status, body) {
  const response = new Response(
    body === undefined ? null : JSON.stringify(body),
    {
      status,
    },
  )
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue(response)
}

describe('api', () => {
  it('fetches content by slug', async () => {
    const fetch = mockFetch(200, { slug: 'main_info', body: 'Hello' })

    const content = await getContent('main_info')

    expect(content.body).toBe('Hello')
    expect(fetch.mock.calls[0][0]).toMatch(/\/api\/v1\/content\/main_info$/)
  })

  it('fetches a media URL by name', async () => {
    const fetch = mockFetch(200, { url: 'https://bucket/video.mp4' })

    const media = await getMediaUrl('footage')

    expect(media.url).toBe('https://bucket/video.mp4')
    expect(fetch.mock.calls[0][0]).toMatch(/\/api\/v1\/media\/footage$/)
  })

  it('posts submissions with the reCAPTCHA token in a header', async () => {
    const fetch = mockFetch(201, { id: 7 })
    const formData = new FormData()

    const result = await createSubmission(formData, 'token-123')

    const [url, options] = fetch.mock.calls[0]
    expect(result).toEqual({ id: 7 })
    expect(url).toMatch(/\/api\/v1\/submissions$/)
    expect(options.method).toBe('POST')
    expect(options.headers['X-Recaptcha-Token']).toBe('token-123')
    expect(options.body).toBe(formData)
  })

  it('throws an ApiError carrying the server message', async () => {
    mockFetch(400, { error: 'Email is invalid.' })

    const error = await getContent('main_info').catch((err) => err)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(400)
    expect(error.serverMessage).toBe('Email is invalid.')
  })

  it('throws an ApiError without a server message for non-JSON errors', async () => {
    mockFetch(502)

    const error = await getContent('main_info').catch((err) => err)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(502)
    expect(error.serverMessage).toBeUndefined()
  })
})
