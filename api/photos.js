import { list } from '@vercel/blob'
import { handleUpload } from '@vercel/blob/client'
import { timingSafeEqual } from 'node:crypto'

const PREFIX = 'birthday-photos/'
const MAX_FILE_SIZE = 10 * 1024 * 1024
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']
const PHOTO_PATH = /^birthday-photos\/(mom|sis)\/[^/]+\.(jpe?g|png|webp|avif)$/i

function httpError(status, message) {
  const error = new Error(message)
  error.statusCode = status
  return error
}

function hasValidPassword(clientPayload) {
  const expected = process.env.PHOTO_UPLOAD_PASSWORD
  if (!expected || Buffer.byteLength(expected) < 16) {
    throw httpError(503, 'Photo uploads need a password with at least 16 characters.')
  }

  let payload
  try {
    payload = JSON.parse(clientPayload || '{}')
  } catch {
    return false
  }

  const password = payload && typeof payload.password === 'string' ? payload.password : ''
  const supplied = Buffer.from(password)
  const configured = Buffer.from(expected)
  return supplied.length === configured.length &&
    supplied.length > 0 &&
    timingSafeEqual(supplied, configured)
}

async function getPhotos(token) {
  const blobs = []
  let cursor

  do {
    const page = await list({ prefix: PREFIX, cursor, token })
    blobs.push(...page.blobs)
    cursor = page.cursor
  } while (cursor)

  const photos = blobs.flatMap((blob) => {
    const match = blob.pathname.match(/^birthday-photos\/(mom|sis)\/[^/]+\.(jpe?g|png|webp|avif)$/i)
    if (!match) return []
    return [{
      person: match[1].toLowerCase(),
      url: blob.url,
      pathname: blob.pathname,
      uploadedAt: blob.uploadedAt,
    }]
  })

  photos.sort((a, b) => new Date(a.uploadedAt) - new Date(b.uploadedAt))
  return photos
}

export default async function handler(request, response) {
  const token = process.env.BLOB_READ_WRITE_TOKEN

  if (request.method === 'GET') {
    if (!token) {
      return response.status(503).json({ error: 'Photo storage is not configured.' })
    }
    try {
      response.setHeader('Cache-Control', 'no-store')
      return response.status(200).json({ photos: await getPhotos(token) })
    } catch (error) {
      console.error('Unable to list uploaded photos', error)
      return response.status(503).json({ error: 'Photo storage is unavailable.' })
    }
  }

  if (request.method !== 'POST') {
    response.setHeader('Allow', 'GET, POST')
    return response.status(405).json({ error: 'Method not allowed.' })
  }

  if (!token) {
    return response.status(503).json({ error: 'Photo storage is not configured.' })
  }

  let body = request.body
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body)
    } catch {
      return response.status(400).json({ error: 'Invalid upload request.' })
    }
  }
  if (!body || typeof body !== 'object') {
    return response.status(400).json({ error: 'Invalid upload request.' })
  }

  try {
    const uploadResponse = await handleUpload({
      body,
      request,
      token,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        if (!hasValidPassword(clientPayload)) {
          throw httpError(401, 'Incorrect photo upload password.')
        }
        if (!PHOTO_PATH.test(pathname)) {
          throw httpError(400, 'Invalid photo path.')
        }

        return {
          allowedContentTypes: ALLOWED_TYPES,
          maximumSizeInBytes: MAX_FILE_SIZE,
          addRandomSuffix: true,
        }
      },
    })

    return response.status(200).json(uploadResponse)
  } catch (error) {
    const status = error.statusCode || 500
    if (status >= 500) console.error('Unable to authorize photo upload', error)
    return response.status(status).json({
      error: status < 500 ? error.message : 'Photo upload is unavailable.',
    })
  }
}
