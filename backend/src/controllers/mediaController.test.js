import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('../clients/bucketClient.js', () => ({
  getPresignedUrl: vi.fn(),
}))

const { getMediaUrl } = await import('./mediaController.js')
const { getPresignedUrl } = await import('../clients/bucketClient.js')

function createMockRes() {
  return {
    set: vi.fn().mockReturnThis(),
    json: vi.fn(),
  }
}

describe('mediaController.getMediaUrl', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns a presigned URL for the desktop footage', async () => {
    getPresignedUrl.mockResolvedValueOnce({
      url: 'https://bucket/footage.mp4?sig=abc',
      expiresAt: 123,
    })
    const res = createMockRes()

    await getMediaUrl({ params: { name: 'footage' } }, res)

    expect(getPresignedUrl).toHaveBeenCalledWith('footage.mp4', {
      contentType: 'video/mp4',
    })
    expect(res.set).toHaveBeenCalledWith('Cache-Control', 'no-store')
    expect(res.json).toHaveBeenCalledWith({
      url: 'https://bucket/footage.mp4?sig=abc',
      expiresAt: 123,
    })
  })

  it('returns a presigned URL for the mobile footage', async () => {
    getPresignedUrl.mockResolvedValueOnce({ url: 'u', expiresAt: 1 })
    const res = createMockRes()

    await getMediaUrl({ params: { name: 'footage-mobile' } }, res)

    expect(getPresignedUrl).toHaveBeenCalledWith('footage_mobile.mov', {
      contentType: 'video/mp4',
    })
  })

  it('throws a 404 for unknown media', async () => {
    await expect(
      getMediaUrl({ params: { name: 'secrets.env' } }, createMockRes()),
    ).rejects.toMatchObject({ status: 404 })
    expect(getPresignedUrl).not.toHaveBeenCalled()
  })

  it('propagates presign failures to the error handler', async () => {
    getPresignedUrl.mockRejectedValueOnce(new Error('bucket unreachable'))

    await expect(
      getMediaUrl({ params: { name: 'footage' } }, createMockRes()),
    ).rejects.toThrow('bucket unreachable')
  })
})
