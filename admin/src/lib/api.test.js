import { describe, expect, it, vi } from 'vitest'
import { mockFetch } from '../test/mockFetch'
import { ApiError, checkToken, createAdminApi } from './api'

const onUnauthorized = vi.fn()
const api = createAdminApi('secret-token', { onUnauthorized })

describe('checkToken', () => {
  it('resolves when the backend accepts the token', async () => {
    const fetch = mockFetch({ '/submissions': { body: { items: [] } } })

    await checkToken('secret-token')

    const [url, options] = fetch.mock.calls[0]
    expect(url).toMatch(/\/api\/v1\/submissions\?limit=1$/)
    expect(options.headers.Authorization).toBe('Bearer secret-token')
  })

  it('throws a 401 ApiError for a wrong token', async () => {
    mockFetch({
      '/submissions': { status: 401, body: { error: 'Unauthorized' } },
    })

    const error = await checkToken('wrong').catch((err) => err)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(401)
    expect(error.serverMessage).toBe('Unauthorized')
  })
})

describe('createAdminApi', () => {
  it('lists a page of submissions with the token', async () => {
    const page = { items: [], total: 0, limit: 6, offset: 12 }
    const fetch = mockFetch({ '/submissions': { body: page } })

    expect(await api.listSubmissions({ limit: 6, offset: 12 })).toEqual(page)

    const [url, options] = fetch.mock.calls[0]
    expect(url).toMatch(/\/submissions\?limit=6&offset=12$/)
    expect(options.headers.Authorization).toBe('Bearer secret-token')
  })

  it('gets content, or null when it does not exist yet', async () => {
    mockFetch({ '/content/main_info': { body: { body: '<p>Hi</p>' } } })
    expect((await api.getContent('main_info')).body).toBe('<p>Hi</p>')

    mockFetch({})
    expect(await api.getContent('main_info')).toBeNull()
  })

  it('saves content as JSON', async () => {
    const fetch = mockFetch({ '/content/main_info': { body: {} } })

    await api.saveContent('main_info', '<p>New</p>')

    const [url, options] = fetch.mock.calls[0]
    expect(url).toMatch(/\/content\/main_info$/)
    expect(options.method).toBe('PUT')
    expect(options.headers['Content-Type']).toBe('application/json')
    expect(options.headers.Authorization).toBe('Bearer secret-token')
    expect(JSON.parse(options.body)).toEqual({ body: '<p>New</p>' })
  })

  it('calls onUnauthorized and still throws when the token is rejected', async () => {
    mockFetch({
      '/submissions': { status: 401, body: { error: 'Unauthorized' } },
    })

    const error = await api
      .listSubmissions({ limit: 6, offset: 0 })
      .catch((err) => err)

    expect(error.status).toBe(401)
    expect(onUnauthorized).toHaveBeenCalledTimes(1)
  })

  it('does not call onUnauthorized for other errors', async () => {
    onUnauthorized.mockClear()
    mockFetch({ '/submissions': { status: 500 } })

    await api.listSubmissions({ limit: 6, offset: 0 }).catch(() => {})

    expect(onUnauthorized).not.toHaveBeenCalled()
  })
})
