const MB = 1024 * 1024
const GB = 1024 * MB
const DAY_MS = 24 * 60 * 60 * 1000

const FALLBACK_EMAIL = 'footage@portagetheaterdocumentary.com'

// Appended to errors that a submitter can't fix by retrying.
export const EMAIL_INSTEAD = `You can email your submission to ${FALLBACK_EMAIL} instead.`

export const UPLOAD_LIMITS = {
  fieldName: 'media',
  maxFiles: 10,
  maxFileSizeBytes: 500 * MB,
  maxTotalSizeBytes: 3 * GB,
  maxTotalSizeLabel: '3 GB',
}

export const ACCEPTED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/tiff',
  'video/mp4',
  'video/quicktime',
  'video/webm',
  'audio/mpeg',
  'application/pdf',
])

export const RATE_LIMIT = {
  maxSubmissions: 2,
  windowMs: 7 * DAY_MS,
}

export const RECAPTCHA = {
  tokenHeader: 'x-recaptcha-token',
  expectedAction: 'submit_form',
  minScore: 0.5,
}
