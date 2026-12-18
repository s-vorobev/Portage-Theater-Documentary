import { Router } from 'express'
import { requireAdmin } from '../../middleware/requireAdmin.js'
import * as contentController from './content.controller.js'

export const contentRouter = Router()

contentRouter.get('/:slug', contentController.get)
contentRouter.put('/:slug', requireAdmin, contentController.save)
