import { open } from 'node:fs/promises'
import { Dropbox } from 'dropbox'
import { env } from '../config/env.js'

// Dropbox rejects single-request uploads over 150 MB, so anything larger than
// one chunk goes through an upload session. Reading one chunk at a time also
// keeps memory flat no matter how big the file is.
export const CHUNK_SIZE_BYTES = 8 * 1024 * 1024

const dbx = new Dropbox({
  clientId: env.DROPBOX_APP_KEY,
  clientSecret: env.DROPBOX_APP_SECRET,
  refreshToken: env.DROPBOX_REFRESH_TOKEN,
})

// Uploads a file from local disk and returns its Dropbox path.
export async function uploadFile(localPath, sizeBytes, filename) {
  const commit = {
    path: `${env.DROPBOX_UPLOAD_FOLDER}/${filename}`,
    mode: { '.tag': 'add' },
    autorename: false,
  }
  const file = await open(localPath, 'r')

  const readChunk = async (offset) => {
    const length = Math.min(CHUNK_SIZE_BYTES, sizeBytes - offset)
    const buffer = Buffer.alloc(length)
    await file.read(buffer, 0, length, offset)
    return buffer
  }

  try {
    if (sizeBytes <= CHUNK_SIZE_BYTES) {
      const { result } = await dbx.filesUpload({
        ...commit,
        contents: await readChunk(0),
      })
      return result.path_display
    }

    const { result: session } = await dbx.filesUploadSessionStart({
      contents: await readChunk(0),
    })
    let offset = CHUNK_SIZE_BYTES

    while (sizeBytes - offset > CHUNK_SIZE_BYTES) {
      await dbx.filesUploadSessionAppendV2({
        cursor: { session_id: session.session_id, offset },
        contents: await readChunk(offset),
      })
      offset += CHUNK_SIZE_BYTES
    }

    const { result } = await dbx.filesUploadSessionFinish({
      cursor: { session_id: session.session_id, offset },
      commit,
      contents: await readChunk(offset),
    })
    return result.path_display
  } finally {
    await file.close()
  }
}

export async function deleteFile(dropboxPath) {
  await dbx.filesDeleteV2({ path: dropboxPath })
}
