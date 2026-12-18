import { rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import multer from 'multer'
import { getClientIp } from '../../lib/clientIp.js'
import { badRequest } from '../../lib/errors.js'
import {
  ACCEPTED_MIME_TYPES,
  EMAIL_INSTEAD,
  RECAPTCHA,
  UPLOAD_LIMITS,
} from './submissions.config.js'
import * as submissionsService from './submissions.service.js'

// These run, in this order, before the controller. The cheap checks come
// first so a rejected request never streams its files to the server.

export async function enforceRateLimit(req, _res, next) {
  await submissionsService.assertWithinRateLimit(getClientIp(req))

  next()
}

export async function verifyHuman(req, _res, next) {
  await submissionsService.assertHuman(req.get(RECAPTCHA.tokenHeader))

  next()
}

// Accepts the multipart upload. Files are streamed to the OS temp dir rather
// than held in memory, then deleted once the response is sent, whatever the
// outcome.
export async function receiveUploads(req, res, next) {
  res.once('close', () => removeTempFiles(req.files))

  try {
    await parseUpload(req, res)
  } catch (err) {
    throw err instanceof multer.MulterError ? toUploadError(err) : err
  }

  const totalBytes = (req.files ?? []).reduce((sum, file) => sum + file.size, 0)
  if (totalBytes > UPLOAD_LIMITS.maxTotalSizeBytes) {
    throw badRequest(
      `Total attachments must be under ${UPLOAD_LIMITS.maxTotalSizeLabel}. ` +
        'Please remove some files.',
    )
  }

  next()
}

const upload = multer({
  dest: tmpdir(),
  limits: {
    files: UPLOAD_LIMITS.maxFiles,
    fileSize: UPLOAD_LIMITS.maxFileSizeBytes,
    fields: 10,
  },
  fileFilter(_req, file, accept) {
    if (ACCEPTED_MIME_TYPES.has(file.mimetype)) return accept(null, true)
    accept(badRequest(`Unsupported file type: ${file.originalname}`))
  },
}).array(UPLOAD_LIMITS.fieldName, UPLOAD_LIMITS.maxFiles)

// Multer is callback-based; this lets receiveUploads await it.
function parseUpload(req, res) {
  return new Promise((resolve, reject) => {
    upload(req, res, (err) => (err ? reject(err) : resolve()))
  })
}

const UPLOAD_ERROR_MESSAGES = {
  LIMIT_FILE_SIZE: `One of your files is too large. ${EMAIL_INSTEAD}`,
  LIMIT_FILE_COUNT: `Too many files. ${EMAIL_INSTEAD}`,
  LIMIT_UNEXPECTED_FILE: `Unexpected file submitted. ${EMAIL_INSTEAD}`,
}

function toUploadError(multerError) {
  return badRequest(
    UPLOAD_ERROR_MESSAGES[multerError.code] ??
      'There was a problem with your file upload.',
  )
}

async function removeTempFiles(files = []) {
  await Promise.allSettled(files.map((file) => rm(file.path, { force: true })))
}
