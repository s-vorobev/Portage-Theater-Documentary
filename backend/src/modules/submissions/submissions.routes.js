import { Router } from 'express'
import { requireAdmin } from '../../middleware/requireAdmin.js'
import * as submissionsController from './submissions.controller.js'
import {
  enforceRateLimit,
  receiveUploads,
  verifyHuman,
} from './submissions.middleware.js'

export const submissionsRouter = Router()

submissionsRouter.get('/', requireAdmin, submissionsController.list)
submissionsRouter.get('/:id', requireAdmin, submissionsController.get)
submissionsRouter.post(
  '/',
  enforceRateLimit,
  verifyHuman,
  receiveUploads,
  submissionsController.create,
)
