import { notFound } from '../../lib/errors.js'
import * as contentRepository from './content.repository.js'

export async function get(slug) {
  const content = await contentRepository.findBySlug(slug)
  if (!content) throw notFound('Content not found')
  return content
}

// Creates the page if it doesn't exist yet, otherwise replaces its body.
export async function save(slug, body) {
  return contentRepository.upsert(slug, body)
}
