import { z } from 'zod'
import { HttpError, notFound } from '../lib/errors.js'

const GENERIC_MESSAGE = 'Something went wrong. Please try again.'

export function notFoundHandler() {
  throw notFound()
}

// Every error response has the shape { error: string, details?: object }.
export function errorHandler(err, req, res, next) {
  // A response already under way can't be replaced, so hand the error to
  // Express's default handler, which closes the connection.
  if (res.headersSent) return next(err)

  const { status, body } = toErrorResponse(err)

  if (status >= 500) {
    console.error('%s %s failed:', req.method, req.originalUrl, err)
  }

  res.status(status).json(body)
}

function toErrorResponse(err) {
  if (err instanceof z.ZodError) {
    return {
      status: 400,
      body: {
        error: err.issues[0]?.message ?? 'Invalid request',
        details: z.flattenError(err).fieldErrors,
      },
    }
  }

  if (err instanceof HttpError) {
    return {
      status: err.status,
      body: { error: err.message, details: err.details },
    }
  }

  // Errors from Express's own parsers (malformed JSON, body too large) are
  // flagged `expose` when their message is safe to show.
  if (err.expose && err.status >= 400 && err.status < 500) {
    return { status: err.status, body: { error: err.message } }
  }

  return { status: 500, body: { error: GENERIC_MESSAGE } }
}
