import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { env } from '../config/env.js'

const s3 = new S3Client({
  endpoint: env.BUCKET_ENDPOINT,
  region: env.BUCKET_REGION,
  forcePathStyle: env.BUCKET_FORCE_PATH_STYLE,
  credentials: {
    accessKeyId: env.BUCKET_ACCESS_KEY,
    secretAccessKey: env.BUCKET_SECRET_KEY,
  },
})

// Returns a time-limited URL the browser can use to GET the object directly
// from the bucket. Signing happens locally; no request is sent to the bucket.
export function presignGetUrl(key, expiresInSeconds) {
  return getSignedUrl(
    s3,
    new GetObjectCommand({ Bucket: env.BUCKET_NAME, Key: key }),
    { expiresIn: expiresInSeconds },
  )
}
