import { randomBytes } from 'node:crypto'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

const sdk = vi.hoisted(() => ({
  filesUpload: vi.fn(),
  filesUploadSessionStart: vi.fn(),
  filesUploadSessionAppendV2: vi.fn(),
  filesUploadSessionFinish: vi.fn(),
  filesDeleteV2: vi.fn(),
}))

vi.mock('dropbox', () => ({
  Dropbox: vi.fn(function () {
    return sdk
  }),
}))

const { CHUNK_SIZE_BYTES, deleteFile, uploadFile } =
  await import('./dropbox.js')

let dir

beforeAll(async () => {
  dir = await mkdtemp(join(tmpdir(), 'dropbox-test-'))
})

afterAll(async () => {
  await rm(dir, { recursive: true, force: true })
})

async function tempFile(size) {
  const path = join(dir, `${size}.bin`)
  const contents = randomBytes(size)
  await writeFile(path, contents)
  return { path, contents }
}

// toEqual walks buffers byte by byte, which is far too slow for 8 MB chunks.
const sameBytes = (actual, expected) =>
  expect(Buffer.compare(actual, expected)).toBe(0)

const commit = (filename) => ({
  path: `/test/${filename}`,
  mode: { '.tag': 'add' },
  autorename: false,
})

describe('uploadFile', () => {
  it('uploads a small file in a single request', async () => {
    const { path, contents } = await tempFile(1024)
    sdk.filesUpload.mockResolvedValue({
      result: { path_display: '/test/a.jpg' },
    })

    const result = await uploadFile(path, contents.length, 'a.jpg')

    expect(result).toBe('/test/a.jpg')
    expect(sdk.filesUpload).toHaveBeenCalledWith({
      ...commit('a.jpg'),
      contents,
    })
    expect(sdk.filesUploadSessionStart).not.toHaveBeenCalled()
  })

  it('uploads a large file in chunks through an upload session', async () => {
    const size = Math.floor(CHUNK_SIZE_BYTES * 2.5)
    const { path, contents } = await tempFile(size)
    sdk.filesUploadSessionStart.mockResolvedValue({
      result: { session_id: 'session-1' },
    })
    sdk.filesUploadSessionAppendV2.mockResolvedValue({ result: null })
    sdk.filesUploadSessionFinish.mockResolvedValue({
      result: { path_display: '/test/big.mov' },
    })

    const result = await uploadFile(path, size, 'big.mov')

    expect(result).toBe('/test/big.mov')

    const [start] = sdk.filesUploadSessionStart.mock.calls[0]
    sameBytes(start.contents, contents.subarray(0, CHUNK_SIZE_BYTES))

    expect(sdk.filesUploadSessionAppendV2).toHaveBeenCalledOnce()
    const [append] = sdk.filesUploadSessionAppendV2.mock.calls[0]
    expect(append.cursor).toEqual({
      session_id: 'session-1',
      offset: CHUNK_SIZE_BYTES,
    })
    sameBytes(
      append.contents,
      contents.subarray(CHUNK_SIZE_BYTES, 2 * CHUNK_SIZE_BYTES),
    )

    const [finish] = sdk.filesUploadSessionFinish.mock.calls[0]
    expect(finish.cursor).toEqual({
      session_id: 'session-1',
      offset: 2 * CHUNK_SIZE_BYTES,
    })
    expect(finish.commit).toEqual(commit('big.mov'))
    sameBytes(finish.contents, contents.subarray(2 * CHUNK_SIZE_BYTES))
  })
})

describe('deleteFile', () => {
  it('deletes by Dropbox path', async () => {
    sdk.filesDeleteV2.mockResolvedValue({})

    await deleteFile('/test/a.jpg')

    expect(sdk.filesDeleteV2).toHaveBeenCalledWith({ path: '/test/a.jpg' })
  })
})
