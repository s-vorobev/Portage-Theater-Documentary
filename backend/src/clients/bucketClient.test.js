import { describe, it, expect, vi, beforeEach } from 'vitest'

const { mockSend, mockGetSignedUrl, mockGetObjectCommand, s3State } =
  vi.hoisted(() => ({
    mockSend: vi.fn(),
    mockGetSignedUrl: vi.fn(),
    mockGetObjectCommand: vi.fn(),
    s3State: { config: null },
  }))

vi.mock('@aws-sdk/client-s3', () => ({
  S3Client: vi.fn().mockImplementation(function (config) {
    s3State.config = config
    return { send: mockSend }
  }),
  GetObjectCommand: mockGetObjectCommand.mockImplementation(function (input) {
    return { input }
  }),
}))

vi.mock('@aws-sdk/s3-request-presigner', () => ({
  getSignedUrl: mockGetSignedUrl,
}))

vi.mock('../config/env.js', () => ({
  env: {
    BUCKET_ENDPOINT: 'https://storage.railway.app',
    BUCKET_REGION: 'auto',
    BUCKET_ACCESS_KEY: 'test-access-key',
    BUCKET_SECRET_KEY: 'test-secret-key',
    BUCKET_NAME: 'test-bucket',
    BUCKET_FORCE_PATH_STYLE: false,
  },
}))

const { getPresignedUrl, clearPresignCache } = await import('./bucketClient.js')

describe('bucketClient', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useRealTimers()
    clearPresignCache()
  })

  it('builds the S3 client from the environment config', () => {
    expect(s3State.config).toEqual({
      endpoint: 'https://storage.railway.app',
      region: 'auto',
      forcePathStyle: false,
      credentials: {
        accessKeyId: 'test-access-key',
        secretAccessKey: 'test-secret-key',
      },
    })
  })

  it('presigns a GetObject command for the given key and bucket', async () => {
    mockGetSignedUrl.mockResolvedValueOnce('https://signed.url/video')

    const { url, expiresAt } = await getPresignedUrl('footage.mp4', {
      contentType: 'video/mp4',
    })

    const expectedInput = {
      Bucket: 'test-bucket',
      Key: 'footage.mp4',
      ResponseContentType: 'video/mp4',
    }
    expect(mockGetObjectCommand).toHaveBeenCalledWith(expectedInput)
    expect(mockGetSignedUrl).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ input: expectedInput }),
      { expiresIn: 21600 },
    )
    expect(url).toBe('https://signed.url/video')
    expect(expiresAt).toBeGreaterThan(Date.now())
  })

  it('reuses a cached URL while it is still fresh', async () => {
    mockGetSignedUrl.mockResolvedValueOnce('https://signed.url/first')

    const first = await getPresignedUrl('footage.mp4')
    const second = await getPresignedUrl('footage.mp4')

    expect(mockGetSignedUrl).toHaveBeenCalledTimes(1)
    expect(second.url).toBe(first.url)
  })

  it('re-signs once the cached URL is close to expiring', async () => {
    vi.useFakeTimers()
    mockGetSignedUrl
      .mockResolvedValueOnce('https://signed.url/first')
      .mockResolvedValueOnce('https://signed.url/second')

    await getPresignedUrl('footage.mp4')
    vi.advanceTimersByTime(5.5 * 60 * 60 * 1000)
    const { url } = await getPresignedUrl('footage.mp4')

    expect(mockGetSignedUrl).toHaveBeenCalledTimes(2)
    expect(url).toBe('https://signed.url/second')
  })

  it('propagates a presign failure', async () => {
    mockGetSignedUrl.mockRejectedValueOnce(new Error('bucket unreachable'))

    await expect(getPresignedUrl('footage.mp4')).rejects.toThrow(
      'bucket unreachable',
    )
  })
})
