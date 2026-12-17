import { Router } from 'express'
import { getMediaUrl } from '../controllers/mediaController.js'

const router = Router()

router.get('/media/:name', getMediaUrl)

export default router
