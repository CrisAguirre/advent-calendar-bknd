import { Router } from 'express'
import { getHealth } from '../controllers/health.controller.js'
import {
  getProgress,
  resetProgress,
  unlockBook,
  unlockDay,
  upsertProgress,
} from '../controllers/progress.controller.js'

const router = Router()

router.get('/health', getHealth)

router.get('/progress/:themeId', getProgress)
router.put('/progress/:themeId', upsertProgress)
router.post('/progress/:themeId/unlock-day', unlockDay)
router.post('/progress/:themeId/unlock-book', unlockBook)
router.delete('/progress/:themeId', resetProgress)

export default router
