import { mediaParams } from './media.schemas.js'
import * as mediaService from './media.service.js'

// Signed URLs stay valid for at least an hour after they are handed out, so
// browsers can safely reuse this response for a few minutes.
const RESPONSE_MAX_AGE_SECONDS = 300

export async function getUrl(req, res) {
  const { name } = mediaParams.parse(req.params)
  res.set('Cache-Control', `public, max-age=${RESPONSE_MAX_AGE_SECONDS}`)
  res.json(await mediaService.getUrl(name))
}
