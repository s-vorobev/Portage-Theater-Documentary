import { Router } from 'express'
import * as mediaController from './media.controller.js'

export const mediaRouter = Router()

mediaRouter.get('/:name', mediaController.getUrl)
