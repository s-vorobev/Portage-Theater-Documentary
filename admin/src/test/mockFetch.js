import { vi } from 'vitest'

// Replaces fetch with one that answers by URL. `routes` maps a substring of
// the URL to a response: { status, body } (status defaults to 200), or a
// function (url, options) returning one. Unmatched URLs answer 404.
export function mockFetch(routes) {
  return vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async (url, options) => {
      const match = Object.entries(routes).find(([part]) => url.includes(part))
      const route = match
        ? match[1]
        : { status: 404, body: { error: 'Not found' } }
      const { status = 200, body } =
        typeof route === 'function' ? route(url, options) : route

      return new Response(body === undefined ? null : JSON.stringify(body), {
        status,
      })
    })
}

export function makeSubmission(overrides = {}) {
  return {
    id: crypto.randomUUID(),
    firstName: 'Ada',
    lastName: 'Lovelace',
    email: 'ada@example.com',
    phone: null,
    message: 'I have photos of the theater.',
    createdAt: '2026-01-01T00:00:00.000Z',
    files: [],
    ...overrides,
  }
}
