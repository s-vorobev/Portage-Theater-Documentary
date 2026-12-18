import express from 'express'
import helmet from 'helmet'
import { corsMiddleware } from './middleware/cors.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import { contentRouter } from './modules/content/content.routes.js'
import { mediaRouter } from './modules/media/media.routes.js'
import { submissionsRouter } from './modules/submissions/submissions.routes.js'

export const API_PREFIX = '/api/v1'

export function createApp() {
  const app = express()

  // This is a public API called from other origins, so let browsers read
  // responses cross-origin (CORS still decides which origins may call it).
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
  app.use(corsMiddleware)
  app.use(express.json({ limit: '1mb' }))

  app.get('/health', (_req, res) => res.json({ status: 'ok' }))

  const api = express.Router()
  api.use('/submissions', submissionsRouter)
  api.use('/content', contentRouter)
  api.use('/media', mediaRouter)
  app.use(API_PREFIX, api)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
