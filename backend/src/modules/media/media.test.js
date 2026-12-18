import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '../../../test/helpers.js'
import * as bucket from '../../lib/bucket.js'
import {
  clearUrlCache,
  getUrl,
  REFRESH_MARGIN_MS,
  URL_TTL_SECONDS,
} from './media.service.js'

vi.mock('../../lib/bucket.js')

beforeEach(() => {
  clearUrlCache()
  let n = 0
  vi.mocked(bucket.presignGetUrl).mockImplementation(
    async (key) => `https://bucket.example/${key}?sig=${++n}`,
  )
})

afterEach(() => {
  vi.useRealTimers()
})

describe('GET /media/:name', () => {
  it.each([
    ['footage', 'footage.mp4'],
    ['footage-mobile', 'footage_mobile.mp4'],
  ])('returns a signed URL for %s', async (name, key) => {
    const res = await api().get(`/media/${name}`)

    expect(res.status).toBe(200)
    expect(res.body).toEqual({
      url: `https://bucket.example/${key}?sig=1`,
      expiresAt: expect.any(Number),
    })
    expect(res.headers['cache-control']).toBe('public, max-age=300')
    expect(bucket.presignGetUrl).toHaveBeenCalledWith(key, URL_TTL_SECONDS)
  })

  it.each(['unknown', 'constructor'])('returns 404 for %s', async (name) => {
    const res = await api().get(`/media/${name}`)

    expect(res.status).toBe(404)
    expect(bucket.presignGetUrl).not.toHaveBeenCalled()
  })

  it('rejects a malformed name', async () => {
    const res = await api().get('/media/__proto__')

    expect(res.status).toBe(400)
    expect(bucket.presignGetUrl).not.toHaveBeenCalled()
  })
})

describe('mediaService.getUrl', () => {
  it('reuses the signed URL while it is fresh', async () => {
    const first = await getUrl('footage')
    const second = await getUrl('footage')

    expect(second).toEqual(first)
    expect(bucket.presignGetUrl).toHaveBeenCalledOnce()
  })

  it('signs a new URL once the cached one is close to expiring', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    const first = await getUrl('footage')

    vi.setSystemTime(Date.now() + URL_TTL_SECONDS * 1000 - REFRESH_MARGIN_MS)
    const second = await getUrl('footage')

    expect(second.url).not.toBe(first.url)
    expect(second.expiresAt).toBeGreaterThan(first.expiresAt)
    expect(bucket.presignGetUrl).toHaveBeenCalledTimes(2)
  })
})
