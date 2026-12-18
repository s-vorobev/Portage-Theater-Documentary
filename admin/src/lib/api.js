const BASE_URL = `${import.meta.env.VITE_API_URL}/api/v1`

// A failed API call. `serverMessage` is the backend's human-readable error,
// when it sent one.
export class ApiError extends Error {
  constructor(status, serverMessage) {
    super(serverMessage ?? `Request failed (${status})`)
    this.name = 'ApiError'
    this.status = status
    this.serverMessage = serverMessage
  }
}

async function request(path, options) {
  const response = await fetch(`${BASE_URL}${path}`, options)
  const data = await response.json().catch(() => null)

  if (!response.ok) throw new ApiError(response.status, data?.error)
  return data
}

function authorized(token, options = {}) {
  return {
    ...options,
    headers: { ...options.headers, Authorization: `Bearer ${token}` },
  }
}

// Resolves if the backend accepts `token`, otherwise throws an ApiError
// (status 401 for a wrong token).
export async function checkToken(token) {
  await request('/submissions?limit=1', authorized(token))
}

// Admin endpoints, called with `token`. When the backend rejects the token
// (401), `onUnauthorized` runs before the error is thrown, so the app can
// sign out in one place instead of every caller checking.
export function createAdminApi(token, { onUnauthorized }) {
  async function adminRequest(path, options) {
    try {
      return await request(path, authorized(token, options))
    } catch (err) {
      if (err.status === 401) onUnauthorized()
      throw err
    }
  }

  return {
    // Returns { items, total, limit, offset }, newest submissions first.
    listSubmissions({ limit, offset }, { signal } = {}) {
      return adminRequest(`/submissions?limit=${limit}&offset=${offset}`, {
        signal,
      })
    },

    // Returns { slug, body, updatedAt }, or null if the page has no content
    // yet (saving creates it).
    async getContent(slug, { signal } = {}) {
      try {
        return await adminRequest(`/content/${slug}`, { signal })
      } catch (err) {
        if (err.status === 404) return null
        throw err
      }
    },

    saveContent(slug, body) {
      return adminRequest(`/content/${slug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body }),
      })
    },
  }
}
