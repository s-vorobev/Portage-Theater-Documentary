import { countWords, formatBytes } from '../../lib/format'

// Client-side copies of the backend's submission limits, so people get
// feedback before uploading. The backend enforces the same rules.
export const MAX_MESSAGE_WORDS = 100
export const MAX_FILES = 10
export const MAX_FILE_SIZE_BYTES = 500 * 1024 * 1024
export const MAX_TOTAL_SIZE_BYTES = 3 * 1024 * 1024 * 1024

export const ACCEPTED_TYPES = [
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
]

// Cuts text down to MAX_MESSAGE_WORDS words. Text within the limit is
// returned untouched, so typing (including trailing spaces) isn't disturbed.
export function limitWords(text) {
  if (countWords(text) <= MAX_MESSAGE_WORDS) return text
  return text.trim().split(/\s+/).slice(0, MAX_MESSAGE_WORDS).join(' ')
}

// Adds newly selected files to the current ones, dropping any that break the
// rules. Returns the kept files and a message about what was dropped ('' if
// nothing was).
export function selectFiles(current, selected) {
  let files = [...current, ...selected]
  let error = ''

  const unsupported = files.filter((f) => !ACCEPTED_TYPES.includes(f.type))
  if (unsupported.length > 0) {
    error = `${unsupported.length} file(s) skipped: only images, videos, MP3 audio, and PDFs are supported.`
    files = files.filter((f) => ACCEPTED_TYPES.includes(f.type))
  }

  const tooLarge = files.filter((f) => f.size > MAX_FILE_SIZE_BYTES)
  if (tooLarge.length > 0) {
    error = `${tooLarge.length} file(s) skipped: each file must be under ${formatBytes(MAX_FILE_SIZE_BYTES)}.`
    files = files.filter((f) => f.size <= MAX_FILE_SIZE_BYTES)
  }

  if (files.length > MAX_FILES) {
    error = `You can only attach up to ${MAX_FILES} files.`
    files = files.slice(0, MAX_FILES)
  }

  const totalBytes = files.reduce((sum, f) => sum + f.size, 0)
  if (totalBytes > MAX_TOTAL_SIZE_BYTES) {
    error = `Total attachments must be under ${formatBytes(MAX_TOTAL_SIZE_BYTES)}. Please remove some files.`
  }

  return { files, error }
}
