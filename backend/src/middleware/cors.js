import cors from 'cors'
import { env } from '../config/env.js'

const LOCALHOST_ORIGIN = /^http:\/\/localhost:\d+$/
const PREFLIGHT_CACHE_SECONDS = 600

// Expands configured hosts into every origin a browser might send for them
// (http/https × www/non-www), so "example.com" also allows
// "https://www.example.com". Localhost hosts aren't given a www variant.
export function expandOrigins(values) {
  const origins = new Set()

  for (const value of values) {
    if (!value) continue

    const host = value
      .replace(/^https?:\/\//i, '')
      .split('/')[0]
      .replace(/^www\./i, '')
    const isLocal = /^(localhost|127\.)/.test(host)
    const hosts = isLocal ? [host] : [host, `www.${host}`]

    for (const h of hosts) {
      origins.add(`https://${h}`)
      origins.add(`http://${h}`)
    }
  }

  return origins
}

const allowedOrigins = expandOrigins([env.FRONTEND_URL, env.ADMIN_URL])

export function isAllowedOrigin(origin) {
  // No Origin header: same-origin or non-browser request (curl, health checks).
  if (!origin) return true
  if (allowedOrigins.has(origin)) return true
  return env.NODE_ENV === 'development' && LOCALHOST_ORIGIN.test(origin)
}

export const corsMiddleware = cors({
  origin: (origin, callback) => callback(null, isAllowedOrigin(origin)),
  maxAge: PREFLIGHT_CACHE_SECONDS,
})
