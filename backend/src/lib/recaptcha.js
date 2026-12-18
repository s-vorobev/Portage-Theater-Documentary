import { env } from '../config/env.js'

const VERIFY_URL = 'https://www.google.com/recaptcha/api/siteverify'
const TIMEOUT_MS = 5000

// Asks Google to verify a reCAPTCHA v3 token. Returns Google's verdict
// ({ success, score, action, ... }); deciding what passes is up to the caller.
export async function verifyToken(token) {
  const response = await fetch(VERIFY_URL, {
    method: 'POST',
    body: new URLSearchParams({
      secret: env.RECAPTCHA_SECRET_KEY,
      response: token,
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })

  if (!response.ok) {
    throw new Error(`reCAPTCHA verification returned ${response.status}`)
  }

  return response.json()
}
