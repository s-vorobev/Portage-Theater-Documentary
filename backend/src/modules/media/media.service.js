import { env } from '../../config/env.js'
import * as bucket from '../../lib/bucket.js'
import { notFound } from '../../lib/errors.js'

// Public name → bucket object key. Only these objects can be requested.
const OBJECT_KEYS = new Map([
  ['footage', env.BUCKET_FOOTAGE_KEY],
  ['footage-mobile', env.BUCKET_FOOTAGE_MOBILE_KEY],
])

// Each signed URL is reused until it is within REFRESH_MARGIN_MS of expiring.
// A stable URL lets the browser cache the video between visits, and every URL
// handed out stays valid for at least the margin.
export const URL_TTL_SECONDS = 6 * 60 * 60
export const REFRESH_MARGIN_MS = 60 * 60 * 1000

const signedUrls = new Map()

// Returns { url, expiresAt }: url streams the object straight from the bucket
// (with Range support) and expiresAt is a Unix timestamp in milliseconds.
export async function getUrl(name) {
  const key = OBJECT_KEYS.get(name)
  if (!key) throw notFound('Media not found')

  const cached = signedUrls.get(key)
  if (cached && cached.expiresAt - Date.now() > REFRESH_MARGIN_MS) {
    return cached
  }

  const signed = {
    url: await bucket.presignGetUrl(key, URL_TTL_SECONDS),
    expiresAt: Date.now() + URL_TTL_SECONDS * 1000,
  }
  signedUrls.set(key, signed)
  return signed
}

export function clearUrlCache() {
  signedUrls.clear()
}
