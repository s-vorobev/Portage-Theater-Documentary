import { randomUUID } from 'node:crypto'
import { extname } from 'node:path'
import * as dropbox from '../../lib/dropbox.js'
import {
  badGateway,
  badRequest,
  internalError,
  notFound,
  tooManyRequests,
} from '../../lib/errors.js'
import * as recaptcha from '../../lib/recaptcha.js'
import { EMAIL_INSTEAD, RATE_LIMIT, RECAPTCHA } from './submissions.config.js'
import * as submissionsRepository from './submissions.repository.js'

export async function get(id) {
  const submission = await submissionsRepository.findById(id)
  if (!submission) throw notFound('Submission not found')
  return submission
}

export async function list({ limit, offset }) {
  const { items, total } = await submissionsRepository.list({ limit, offset })
  return { items, total, limit, offset }
}

export async function assertWithinRateLimit(ipAddress) {
  const since = new Date(Date.now() - RATE_LIMIT.windowMs)
  const count = await submissionsRepository.countByIpSince(ipAddress, since)

  if (count >= RATE_LIMIT.maxSubmissions) {
    throw tooManyRequests(
      `Too many submissions from this connection. ${EMAIL_INSTEAD}`,
    )
  }
}

export async function assertHuman(recaptchaToken) {
  if (!recaptchaToken) throw badRequest('Missing verification token')

  const verdict = await recaptcha.verifyToken(recaptchaToken)
  const passed =
    verdict.success &&
    verdict.action === RECAPTCHA.expectedAction &&
    verdict.score >= RECAPTCHA.minScore

  if (!passed) {
    console.warn('reCAPTCHA rejected a submission:', {
      success: verdict.success,
      action: verdict.action,
      score: verdict.score,
      errorCodes: verdict['error-codes'],
    })
    throw badRequest('Verification failed. Please try again.')
  }
}

// Uploads the files to Dropbox, then stores the submission. If either step
// fails, files already uploaded are deleted so nothing is left orphaned.
export async function create({ fields, files, ipAddress }) {
  const storedFiles = await uploadToDropbox(files)

  try {
    return await submissionsRepository.create(
      { ...fields, ipAddress },
      storedFiles,
    )
  } catch (err) {
    console.error('Saving submission failed; removing its Dropbox files:', err)
    await deleteFromDropbox(storedFiles)
    throw internalError('Failed to save your submission. Please try again.')
  }
}

async function uploadToDropbox(files) {
  const storedFiles = []

  try {
    for (const file of files) {
      const generatedFilename = generateFilename(file.originalname)
      const dropboxPath = await dropbox.uploadFile(
        file.path,
        file.size,
        generatedFilename,
      )

      storedFiles.push({
        originalFilename: file.originalname,
        generatedFilename,
        dropboxPath,
        mimeType: file.mimetype,
        sizeBytes: file.size,
      })
    }
    return storedFiles
  } catch (err) {
    console.error('Dropbox upload failed; removing files already sent:', err)
    await deleteFromDropbox(storedFiles)
    throw badGateway('Failed to upload one or more files. Please try again.')
  }
}

async function deleteFromDropbox(storedFiles) {
  await Promise.allSettled(
    storedFiles.map((file) => dropbox.deleteFile(file.dropboxPath)),
  )
}

// A random name that keeps the original extension, so submitters' filenames
// can't collide or carry odd characters into Dropbox.
function generateFilename(originalName) {
  return `${randomUUID()}${extname(originalName).toLowerCase()}`
}
