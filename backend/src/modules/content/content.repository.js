import * as db from '../../lib/db.js'

const COLUMNS = `
  slug,
  body,
  updated_at AS "updatedAt"`

const FIND_BY_SLUG = `
  SELECT ${COLUMNS}
  FROM content
  WHERE slug = $1`

const UPSERT = `
  INSERT INTO content (slug, body)
  VALUES ($1, $2)
  ON CONFLICT (slug) DO UPDATE
    SET body = EXCLUDED.body, updated_at = now()
  RETURNING ${COLUMNS}`

export async function findBySlug(slug) {
  const [content] = await db.query(FIND_BY_SLUG, [slug])
  return content ?? null
}

export async function upsert(slug, body) {
  const [content] = await db.query(UPSERT, [slug, body])
  return content
}
