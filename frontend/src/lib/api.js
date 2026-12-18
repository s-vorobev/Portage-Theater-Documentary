const BASE_URL = `${import.meta.env.VITE_API_URL}/api/v1`

// A failed API call. `serverMessage` is the backend's human-readable error,
// safe to show to the user, when it sent one.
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

export function getContent(slug, { signal } = {}) {
  return request(`/content/${slug}`, { signal })
}

// Returns { url, expiresAt }: a short-lived URL that streams the video
// straight from the bucket.
export function getMediaUrl(name, { signal } = {}) {
  return request(`/media/${name}`, { signal })
}

export function createSubmission(formData, recaptchaToken) {
  return request('/submissions', {
    method: 'POST',
    headers: { 'X-Recaptcha-Token': recaptchaToken },
    body: formData,
  })
}
