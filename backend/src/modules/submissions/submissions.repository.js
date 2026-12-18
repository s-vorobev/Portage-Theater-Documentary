import * as db from '../../lib/db.js'

// A submission with its files aggregated into a JSON array.
const SELECT_WITH_FILES = `
  SELECT
    s.submission_id AS id,
    s.first_name    AS "firstName",
    s.last_name     AS "lastName",
    s.email,
    s.phone,
    s.message,
    s.created_at    AS "createdAt",
    COALESCE(
      json_agg(
        json_build_object(
          'originalFilename',  f.original_filename,
          'generatedFilename', f.generated_filename,
          'mimeType',          f.mime_type,
          'sizeBytes',         f.file_size_bytes
        ) ORDER BY f.original_filename
      ) FILTER (WHERE f.file_id IS NOT NULL),
      '[]'
    ) AS files
  FROM submissions s
  LEFT JOIN submission_files f ON f.submission_id = s.submission_id`

const FIND_BY_ID = `
  ${SELECT_WITH_FILES}
  WHERE s.submission_id = $1
  GROUP BY s.submission_id`

const LIST_PAGE = `
  ${SELECT_WITH_FILES}
  GROUP BY s.submission_id
  ORDER BY s.created_at DESC
  LIMIT $1 OFFSET $2`

const COUNT_ALL = `
  SELECT count(*) AS count
  FROM submissions`

const COUNT_BY_IP_SINCE = `
  SELECT count(*) AS count
  FROM submissions
  WHERE ip_address = $1 AND created_at > $2`

const INSERT_SUBMISSION = `
  INSERT INTO submissions (first_name, last_name, email, phone, message, ip_address)
  VALUES ($1, $2, $3, $4, $5, $6)
  RETURNING submission_id AS id`

// Inserts every file row in one round trip by unnesting parallel arrays.
const INSERT_FILES = `
  INSERT INTO submission_files
    (submission_id, original_filename, generated_filename, dropbox_path, mime_type, file_size_bytes)
  SELECT $1::uuid, *
  FROM unnest($2::text[], $3::text[], $4::text[], $5::text[], $6::bigint[])`

export async function findById(id) {
  const [submission] = await db.query(FIND_BY_ID, [id])
  return submission ?? null
}

export async function list({ limit, offset }) {
  const [items, [{ count }]] = await Promise.all([
    db.query(LIST_PAGE, [limit, offset]),
    db.query(COUNT_ALL),
  ])
  return { items, total: count }
}

export async function countByIpSince(ipAddress, since) {
  const [{ count }] = await db.query(COUNT_BY_IP_SINCE, [ipAddress, since])
  return count
}

// Stores a submission and its file records atomically; returns the new id.
export async function create(submission, files) {
  return db.withTransaction(async (tx) => {
    const [{ id }] = await tx.query(INSERT_SUBMISSION, [
      submission.firstName,
      submission.lastName,
      submission.email,
      submission.phone,
      submission.message,
      submission.ipAddress,
    ])

    if (files.length > 0) {
      await tx.query(INSERT_FILES, [
        id,
        files.map((file) => file.originalFilename),
        files.map((file) => file.generatedFilename),
        files.map((file) => file.dropboxPath),
        files.map((file) => file.mimeType),
        files.map((file) => file.sizeBytes),
      ])
    }

    return id
  })
}
