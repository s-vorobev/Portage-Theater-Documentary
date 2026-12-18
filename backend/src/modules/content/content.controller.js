import { contentBody, contentParams } from './content.schemas.js'
import * as contentService from './content.service.js'

export async function get(req, res) {
  const { slug } = contentParams.parse(req.params)
  res.json(await contentService.get(slug))
}

export async function save(req, res) {
  const { slug } = contentParams.parse(req.params)
  const { body } = contentBody.parse(req.body ?? {})
  res.json(await contentService.save(slug, body))
}
