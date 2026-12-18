import { createHash, timingSafeEqual } from 'node:crypto'
import { env } from '../config/env.js'
import { unauthorized } from '../lib/errors.js'

// Hashing both sides gives equal-length buffers, so the constant-time compare
// doesn't leak the token's length either.
const sha256 = (value) => createHash('sha256').update(value).digest()
const expectedDigest = sha256(env.ADMIN_TOKEN)

// Requires `Authorization: Bearer <ADMIN_TOKEN>`.
export function requireAdmin(req, _res, next) {
  const [scheme, token] = (req.get('authorization') ?? '').split(' ')
  const isValid =
    scheme === 'Bearer' &&
    Boolean(token) &&
    timingSafeEqual(sha256(token), expectedDigest)

  if (!isValid) throw unauthorized()

  next()
}
