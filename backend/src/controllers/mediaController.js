import { getPresignedUrl } from '../clients/bucketClient.js'
import { HttpError } from '../utils/HttpError.js'

// Only these objects can be requested. The browser gets a presigned URL and
// streams straight from the bucket, which handles Range requests natively.

export const MEDIA = {
  footage: { key: 'footage.mp4', contentType: 'video/mp4' },
  'footage-mobile': { key: 'footage_mobile.mp4', contentType: 'video/mp4' },
}

export async function getMediaUrl(req, res) {
  const media = MEDIA[req.params.name]
  if (!media) throw new HttpError(404, 'Media not found')

  const { url, expiresAt } = await getPresignedUrl(media.key, {
    contentType: media.contentType,
  })

  res.set('Cache-Control', 'no-store')
  res.json({ url, expiresAt })
}
