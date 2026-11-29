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

async function getPhotos() {
  const blobs = []
  let cursor

  do {
    const page = await list({ prefix: PREFIX, cursor })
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

export default async function handler(request) {
  if (request.method === 'GET') {
    try {
      return Response.json(
        { photos: await getPhotos() },
        { headers: { 'Cache-Control': 'no-store' } },
      )
    } catch (error) {
      console.error('Unable to list uploaded photos', error)
      return Response.json({ error: 'Photo storage is unavailable.' }, { status: 503 })
    }
  }

  if (request.method !== 'POST') {
    return Response.json({ error: 'Method not allowed.' }, { status: 405, headers: { Allow: 'GET, POST' } })
  }

  let body
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid upload request.' }, { status: 400 })
  }

  try {
    const response = await handleUpload({
      body,
      request,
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

    return Response.json(response)
  } catch (error) {
    const status = error.statusCode || 500
    if (status >= 500) console.error('Unable to authorize photo upload', error)
    return Response.json(
      { error: status < 500 ? error.message : 'Photo upload is unavailable.' },
      { status },
    )
  }
}
