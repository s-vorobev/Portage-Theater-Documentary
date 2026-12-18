// Runs the repositories' SQL against a real, disposable Postgres database.
// Skipped unless TEST_DATABASE_URL is set. The database is wiped, so never
// point this at anything but a throwaway database. Example:
//   docker run --rm -d -p 55432:5432 -e POSTGRES_PASSWORD=pt postgres:17-alpine
//   TEST_DATABASE_URL=postgres://postgres:pt@localhost:55432/postgres npm run test:integration
import { readFile } from 'node:fs/promises'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { pool } from '../../src/lib/db.js'
import * as contentRepository from '../../src/modules/content/content.repository.js'
import * as submissionsRepository from '../../src/modules/submissions/submissions.repository.js'

const enabled = Boolean(process.env.TEST_DATABASE_URL)

const submission = (overrides = {}) => ({
  firstName: 'Ada',
  lastName: 'Lovelace',
  email: 'ada@example.com',
  phone: '5551234567',
  message: 'Photos from 1962.',
  ipAddress: '203.0.113.7',
  ...overrides,
})

const file = (name, sizeBytes = 1024) => ({
  originalFilename: name,
  generatedFilename: `${crypto.randomUUID()}.jpg`,
  dropboxPath: `/test/${name}`,
  mimeType: 'image/jpeg',
  sizeBytes,
})

describe.skipIf(!enabled)('repositories (Postgres)', () => {
  beforeAll(async () => {
    const schema = await readFile(
      new URL('../../db/schema.sql', import.meta.url),
      'utf8',
    )
    await pool.query(
      'DROP TABLE IF EXISTS submission_files, submissions, content CASCADE',
    )
    await pool.query(schema)
  })

  beforeEach(async () => {
    await pool.query('TRUNCATE submission_files, submissions, content')
  })

  afterAll(async () => {
    await pool.end()
  })

  describe('submissionsRepository', () => {
    it('creates a submission with files and reads it back', async () => {
      const big = 5 * 1024 * 1024 * 1024 // larger than a 32-bit int
      const id = await submissionsRepository.create(submission(), [
        file('b.jpg', big),
        file('a.jpg'),
      ])

      const found = await submissionsRepository.findById(id)

      expect(found).toEqual({
        id,
        firstName: 'Ada',
        lastName: 'Lovelace',
        email: 'ada@example.com',
        phone: '5551234567',
        message: 'Photos from 1962.',
        createdAt: expect.any(Date),
        files: [
          expect.objectContaining({
            originalFilename: 'a.jpg',
            sizeBytes: 1024,
          }),
          expect.objectContaining({
            originalFilename: 'b.jpg',
            sizeBytes: big,
          }),
        ],
      })
    })

    it('stores a submission without files', async () => {
      const id = await submissionsRepository.create(
        submission({ phone: null }),
        [],
      )

      const found = await submissionsRepository.findById(id)

      expect(found.files).toEqual([])
      expect(found.phone).toBeNull()
    })

    it('rolls back the submission when a file insert fails', async () => {
      const duplicate = file('a.jpg')

      await expect(
        submissionsRepository.create(submission(), [duplicate, duplicate]),
      ).rejects.toThrow(/duplicate key/)

      const { total } = await submissionsRepository.list({
        limit: 10,
        offset: 0,
      })
      expect(total).toBe(0)
    })

    it('returns null for an unknown id', async () => {
      expect(
        await submissionsRepository.findById(crypto.randomUUID()),
      ).toBeNull()
    })

    it('lists newest first with paging and a total', async () => {
      for (const name of ['first', 'second', 'third']) {
        await submissionsRepository.create(submission({ firstName: name }), [])
      }

      const page = await submissionsRepository.list({ limit: 2, offset: 0 })
      const rest = await submissionsRepository.list({ limit: 2, offset: 2 })

      expect(page.total).toBe(3)
      expect(page.items.map((s) => s.firstName)).toEqual(['third', 'second'])
      expect(rest.items.map((s) => s.firstName)).toEqual(['first'])
    })

    it('counts recent submissions per IP', async () => {
      await submissionsRepository.create(submission(), [])
      await submissionsRepository.create(submission(), [])
      await submissionsRepository.create(
        submission({ ipAddress: '198.51.100.1' }),
        [],
      )
      const hourAgo = new Date(Date.now() - 60 * 60 * 1000)

      expect(
        await submissionsRepository.countByIpSince('203.0.113.7', hourAgo),
      ).toBe(2)
      expect(
        await submissionsRepository.countByIpSince('203.0.113.7', new Date()),
      ).toBe(0)
    })
  })

  describe('contentRepository', () => {
    it('creates content on first save and updates it afterwards', async () => {
      const created = await contentRepository.upsert('main_info', '<p>v1</p>')
      const updated = await contentRepository.upsert('main_info', '<p>v2</p>')

      expect(created).toEqual({
        slug: 'main_info',
        body: '<p>v1</p>',
        updatedAt: expect.any(Date),
      })
      expect(updated.body).toBe('<p>v2</p>')
      expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(
        created.updatedAt.getTime(),
      )
      expect(await contentRepository.findBySlug('main_info')).toEqual(updated)
    })

    it('returns null for an unknown slug', async () => {
      expect(await contentRepository.findBySlug('missing')).toBeNull()
    })
  })
})
