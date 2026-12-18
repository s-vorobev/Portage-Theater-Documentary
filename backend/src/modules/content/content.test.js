import { describe, expect, it, vi } from 'vitest'
import { ADMIN_HEADERS, api } from '../../../test/helpers.js'
import * as contentRepository from './content.repository.js'

vi.mock('./content.repository.js')

const content = {
  slug: 'main_info',
  body: '<p>The Portage opened in 1920.</p>',
  updatedAt: '2026-12-01T12:00:00.000Z',
}

describe('GET /content/:slug', () => {
  it('returns the page content', async () => {
    vi.mocked(contentRepository.findBySlug).mockResolvedValue(content)

    const res = await api().get('/content/main_info')

    expect(res.status).toBe(200)
    expect(res.body).toEqual(content)
    expect(contentRepository.findBySlug).toHaveBeenCalledWith('main_info')
  })

  it('returns 404 for an unknown slug', async () => {
    vi.mocked(contentRepository.findBySlug).mockResolvedValue(null)

    const res = await api().get('/content/missing')

    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: 'Content not found' })
  })

  it('rejects a malformed slug', async () => {
    const res = await api().get('/content/Not%20Valid')

    expect(res.status).toBe(400)
    expect(contentRepository.findBySlug).not.toHaveBeenCalled()
  })

  it('hides internal errors behind a generic 500', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.mocked(contentRepository.findBySlug).mockRejectedValue(
      new Error('connection refused'),
    )

    const res = await api().get('/content/main_info')

    expect(res.status).toBe(500)
    expect(res.body).toEqual({
      error: 'Something went wrong. Please try again.',
    })
  })
})

describe('PUT /content/:slug', () => {
  it('requires the admin token', async () => {
    const res = await api().put('/content/main_info').send({ body: 'x' })

    expect(res.status).toBe(401)
    expect(contentRepository.upsert).not.toHaveBeenCalled()
  })

  it('saves the body and returns the stored content', async () => {
    vi.mocked(contentRepository.upsert).mockResolvedValue(content)

    const res = await api()
      .put('/content/main_info')
      .set(ADMIN_HEADERS)
      .send({ body: content.body })

    expect(res.status).toBe(200)
    expect(res.body).toEqual(content)
    expect(contentRepository.upsert).toHaveBeenCalledWith(
      'main_info',
      content.body,
    )
  })

  it.each([
    ['missing', {}],
    ['blank', { body: '   ' }],
    ['not a string', { body: 42 }],
  ])('rejects a %s body', async (_label, payload) => {
    const res = await api()
      .put('/content/main_info')
      .set(ADMIN_HEADERS)
      .send(payload)

    expect(res.status).toBe(400)
    expect(res.body.error).toBe('Body is required')
    expect(contentRepository.upsert).not.toHaveBeenCalled()
  })
})
