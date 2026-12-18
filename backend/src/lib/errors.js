// An error whose status and message are safe to send to the client.
// Anything else that reaches the error handler is reported as a generic 500.
// Throw these through the helpers below rather than constructing them.
export class HttpError extends Error {
  constructor(status, message, details) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    if (details !== undefined) this.details = details
  }
}

export const badRequest = (message, details) =>
  new HttpError(400, message, details)

export const unauthorized = (message = 'Unauthorized') =>
  new HttpError(401, message)

export const notFound = (message = 'Not found') => new HttpError(404, message)

export const tooManyRequests = (message) => new HttpError(429, message)

export const internalError = (message) => new HttpError(500, message)

export const badGateway = (message) => new HttpError(502, message)
