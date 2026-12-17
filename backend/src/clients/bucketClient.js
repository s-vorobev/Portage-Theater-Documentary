import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { env } from '../config/env.js'

// Presigned URLs live for 6 hours. We cache each one and hand out the same URL
// until it is within REFRESH_MARGIN of expiring, so the browser sees a stable
// URL and can reuse its HTTP cache instead of re-downloading the video.
export const PRESIGN_EXPIRES_IN_SECONDS = 6 * 60 * 60
const REFRESH_MARGIN_MS = 60 * 60 * 1000

const s3 = new S3Client({
  endpoint: env.BUCKET_ENDPOINT,
  region: env.BUCKET_REGION,
  forcePathStyle: env.BUCKET_FORCE_PATH_STYLE,
  credentials: {
    accessKeyId: env.BUCKET_ACCESS_KEY,
    secretAccessKey: env.BUCKET_SECRET_KEY,
  },
})

const cache = new Map()

export async function getPresignedUrl(key, { contentType } = {}) {
  const cached = cache.get(key)
  if (cached && cached.expiresAt - Date.now() > REFRESH_MARGIN_MS) {
    return cached
  }

  const url = await getSignedUrl(
    s3,
    new GetObjectCommand({
      Bucket: env.BUCKET_NAME,
      Key: key,
      ...(contentType && { ResponseContentType: contentType }),
    }),
    { expiresIn: PRESIGN_EXPIRES_IN_SECONDS },
  )

  const entry = {
    url,
    expiresAt: Date.now() + PRESIGN_EXPIRES_IN_SECONDS * 1000,
  }
  cache.set(key, entry)
  return entry
}

export function clearPresignCache() {
  cache.clear()
}
