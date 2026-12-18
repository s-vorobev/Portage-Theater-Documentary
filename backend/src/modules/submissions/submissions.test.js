import { existsSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ADMIN_HEADERS, api } from '../../../test/helpers.js'
import * as dropbox from '../../lib/dropbox.js'
import * as recaptcha from '../../lib/recaptcha.js'
import * as submissionsRepository from './submissions.repository.js'

vi.mock('../../lib/dropbox.js')
vi.mock('../../lib/recaptcha.js')
vi.mock('./submissions.repository.js')

const SUBMISSION_ID = '3f0c1b8e-5a2d-4c1e-9b7a-2d4e6f8a0b1c'
const HUMAN = { success: true, action: 'submit_form', score: 0.9 }

const validForm = {
  firstName: '  Ada ',
  lastName: 'Lovelace',
  email: 'ada@example.com',
  phone: '(555) 123-4567',
  message: 'I have photos of the theater from 1962.',
}

function submit(form = validForm, { token = 'token', files = [] } = {}) {
  const req = api().post('/submissions').set('X-Real-IP', '203.0.113.7')
  if (token) req.set('X-Recaptcha-Token', token)
  for (const [key, value] of Object.entries(form)) req.field(key, value)
  for (const file of files) {
    req.attach('media', Buffer.from(file.content ?? 'data'), {
      filename: file.name,
      contentType: file.type,
    })
  }
  return req
}

const photo = { name: 'Marquee.JPG', type: 'image/jpeg', content: 'jpeg-bytes' }

beforeEach(() => {
  vi.mocked(submissionsRepository.countByIpSince).mockResolvedValue(0)
  vi.mocked(submissionsRepository.create).mockResolvedValue(SUBMISSION_ID)
  vi.mocked(recaptcha.verifyToken).mockResolvedValue(HUMAN)
  vi.mocked(dropbox.uploadFile).mockImplementation(
    async (_path, _size, name) => `/test/${name}`,
  )
  vi.mocked(dropbox.deleteFile).mockResolvedValue()
})

describe('POST /submissions', () => {
  it('uploads the files, stores the submission and returns its id', async () => {
    let tempPath
    vi.mocked(dropbox.uploadFile).mockImplementation(async (path, _s, name) => {
      tempPath = path
      expect(existsSync(path)).toBe(true)
      return `/test/${name}`
    })

    const res = await submit(validForm, { files: [photo] })

    expect(res.status).toBe(201)
    expect(res.body).toEqual({ id: SUBMISSION_ID })

    expect(submissionsRepository.countByIpSince).toHaveBeenCalledWith(
      '203.0.113.7',
      expect.any(Date),
    )
    expect(recaptcha.verifyToken).toHaveBeenCalledWith('token')
    expect(dropbox.uploadFile).toHaveBeenCalledWith(
      expect.any(String),
      photo.content.length,
      expect.stringMatching(/^[0-9a-f-]{36}\.jpg$/),
    )
    expect(submissionsRepository.create).toHaveBeenCalledWith(
      {
        firstName: 'Ada',
        lastName: 'Lovelace',
        email: 'ada@example.com',
        phone: '5551234567',
        message: validForm.message,
        ipAddress: '203.0.113.7',
      },
      [
        {
          originalFilename: 'Marquee.JPG',
          generatedFilename: expect.stringMatching(/\.jpg$/),
          dropboxPath: expect.stringMatching(/^\/test\/.+\.jpg$/),
          mimeType: 'image/jpeg',
          sizeBytes: photo.content.length,
        },
      ],
    )

    await delay(20)
    expect(existsSync(tempPath)).toBe(false)
  })

  it('accepts a submission without files or phone number', async () => {
    const { phone: _phone, ...form } = validForm

    const res = await submit(form)

    expect(res.status).toBe(201)
    expect(submissionsRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({ phone: null }),
      [],
    )
  })

  it('accepts a JSON submission that carries no files', async () => {
    const res = await api()
      .post('/submissions')
      .set('X-Recaptcha-Token', 'token')
      .send(validForm)

    expect(res.status).toBe(201)
    expect(submissionsRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({ firstName: 'Ada' }),
      [],
    )
  })

  it('rejects with 429 once the IP hit the limit, before verifying or uploading', async () => {
    vi.mocked(submissionsRepository.countByIpSince).mockResolvedValue(2)

    const res = await submit(validForm, { files: [photo] })

    expect(res.status).toBe(429)
    expect(res.body.error).toMatch(/footage@portagetheaterdocumentary\.com/)
    expect(recaptcha.verifyToken).not.toHaveBeenCalled()
    expect(dropbox.uploadFile).not.toHaveBeenCalled()
  })

  it('rejects a request without a reCAPTCHA token', async () => {
    const res = await submit(validForm, { token: null })

    expect(res.status).toBe(400)
    expect(res.body.error).toBe('Missing verification token')
  })

  it.each([
    ['failed verification', { ...HUMAN, success: false }],
    ['wrong action', { ...HUMAN, action: 'login' }],
    ['low score', { ...HUMAN, score: 0.2 }],
  ])('rejects a token with %s', async (_label, verdict) => {
    vi.mocked(recaptcha.verifyToken).mockResolvedValue(verdict)
    vi.spyOn(console, 'warn').mockImplementation(() => {})

    const res = await submit()

    expect(res.status).toBe(400)
    expect(res.body.error).toBe('Verification failed. Please try again.')
    expect(submissionsRepository.create).not.toHaveBeenCalled()
  })

  it('returns field errors for an invalid form', async () => {
    const res = await submit({ ...validForm, email: 'nope', phone: '123' })

    expect(res.status).toBe(400)
    expect(res.body.error).toBe('Must be a valid email address')
    expect(res.body.details).toEqual({
      email: ['Must be a valid email address'],
      phone: ['Must be a 10-digit phone number'],
    })
    expect(dropbox.uploadFile).not.toHaveBeenCalled()
  })

  it('rejects messages over 100 words', async () => {
    const res = await submit({ ...validForm, message: 'word '.repeat(101) })

    expect(res.status).toBe(400)
    expect(res.body.error).toBe('Message must be 100 words or fewer')
  })

  it('rejects unsupported file types', async () => {
    const res = await submit(validForm, {
      files: [{ name: 'virus.exe', type: 'application/x-msdownload' }],
    })

    expect(res.status).toBe(400)
    expect(res.body.error).toBe('Unsupported file type: virus.exe')
  })

  it('rejects more than 10 files', async () => {
    const files = Array.from({ length: 11 }, (_, i) => ({
      ...photo,
      name: `photo-${i}.jpg`,
    }))

    const res = await submit(validForm, { files })

    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/^Too many files\./)
  })

  it('deletes already-uploaded files when a Dropbox upload fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.mocked(dropbox.uploadFile)
      .mockResolvedValueOnce('/test/first.jpg')
      .mockRejectedValueOnce(new Error('Dropbox down'))

    const res = await submit(validForm, {
      files: [photo, { ...photo, name: 'second.jpg' }],
    })

    expect(res.status).toBe(502)
    expect(dropbox.deleteFile).toHaveBeenCalledExactlyOnceWith(
      '/test/first.jpg',
    )
    expect(submissionsRepository.create).not.toHaveBeenCalled()
  })

  it('deletes the uploaded files when saving to the database fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.mocked(submissionsRepository.create).mockRejectedValue(new Error('db'))

    const res = await submit(validForm, { files: [photo] })

    expect(res.status).toBe(500)
    expect(res.body.error).toBe(
      'Failed to save your submission. Please try again.',
    )
    expect(dropbox.deleteFile).toHaveBeenCalledOnce()
  })
})

describe('GET /submissions', () => {
  it('requires the admin token', async () => {
    const res = await api().get('/submissions')

    expect(res.status).toBe(401)
    expect(submissionsRepository.list).not.toHaveBeenCalled()
  })

  it('rejects a wrong admin token', async () => {
    const res = await api()
      .get('/submissions')
      .set('Authorization', 'Bearer wrong-token')

    expect(res.status).toBe(401)
  })

  it('returns a page of submissions with the total count', async () => {
    const items = [{ id: SUBMISSION_ID, firstName: 'Ada', files: [] }]
    vi.mocked(submissionsRepository.list).mockResolvedValue({
      items,
      total: 41,
    })

    const res = await api()
      .get('/submissions?limit=5&offset=10')
      .set(ADMIN_HEADERS)

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ items, total: 41, limit: 5, offset: 10 })
    expect(submissionsRepository.list).toHaveBeenCalledWith({
      limit: 5,
      offset: 10,
    })
  })

  it('uses default paging when none is given', async () => {
    vi.mocked(submissionsRepository.list).mockResolvedValue({
      items: [],
      total: 0,
    })

    await api().get('/submissions').set(ADMIN_HEADERS)

    expect(submissionsRepository.list).toHaveBeenCalledWith({
      limit: 20,
      offset: 0,
    })
  })

  it('rejects out-of-range paging', async () => {
    const res = await api().get('/submissions?limit=500').set(ADMIN_HEADERS)

    expect(res.status).toBe(400)
    expect(res.body.details).toHaveProperty('limit')
  })
})

describe('GET /submissions/:id', () => {
  it('returns the submission', async () => {
    const submission = { id: SUBMISSION_ID, firstName: 'Ada', files: [] }
    vi.mocked(submissionsRepository.findById).mockResolvedValue(submission)

    const res = await api()
      .get(`/submissions/${SUBMISSION_ID}`)
      .set(ADMIN_HEADERS)

    expect(res.status).toBe(200)
    expect(res.body).toEqual(submission)
  })

  it('returns 404 for an unknown id', async () => {
    vi.mocked(submissionsRepository.findById).mockResolvedValue(null)

    const res = await api()
      .get(`/submissions/${SUBMISSION_ID}`)
      .set(ADMIN_HEADERS)

    expect(res.status).toBe(404)
    expect(res.body.error).toBe('Submission not found')
  })

  it('returns 400 for a malformed id instead of querying', async () => {
    const res = await api().get('/submissions/not-a-uuid').set(ADMIN_HEADERS)

    expect(res.status).toBe(400)
    expect(submissionsRepository.findById).not.toHaveBeenCalled()
  })
})
