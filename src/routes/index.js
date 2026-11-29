import { Router } from 'express'
import { getHealth } from '../controllers/health.controller.js'
import {
  getProgress,
  listProgress,
  resetProgress,
  unlockBook,
  unlockDay,
  upsertProgress,
} from '../controllers/progress.controller.js'
import { resolveClientId } from '../middlewares/clientIdentity.js'

const router = Router()

router.get('/health', getHealth)

// Every progress route is scoped to the anonymous client id.
router.get('/progress', resolveClientId, listProgress)
router.get('/progress/:themeId', resolveClientId, getProgress)
router.put('/progress/:themeId', resolveClientId, upsertProgress)
router.post('/progress/:themeId/unlock-day', resolveClientId, unlockDay)
router.post('/progress/:themeId/unlock-book', resolveClientId, unlockBook)
router.delete('/progress/:themeId', resolveClientId, resetProgress)

export default router
