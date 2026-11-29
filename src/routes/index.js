import { Router } from 'express'
import { listAllProgress } from '../controllers/admin.controller.js'
import { login, logout, me } from '../controllers/auth.controller.js'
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
import { loginRateLimit } from '../middlewares/loginRateLimit.js'
import { requireAuth } from '../middlewares/requireAuth.js'

const router = Router()

router.get('/health', getHealth)

// Authentication (session cookie). Login is rate limited; /me and /admin are
// protected by the signed cookie middleware.
router.post('/auth/login', loginRateLimit, login)
router.get('/auth/me', requireAuth, me)
router.post('/auth/logout', logout)
router.get('/admin/progress', requireAuth, listAllProgress)

// Every progress route is scoped to the anonymous client id.
router.get('/progress', resolveClientId, listProgress)
router.get('/progress/:themeId', resolveClientId, getProgress)
router.put('/progress/:themeId', resolveClientId, upsertProgress)
router.post('/progress/:themeId/unlock-day', resolveClientId, unlockDay)
router.post('/progress/:themeId/unlock-book', resolveClientId, unlockBook)
router.delete('/progress/:themeId', resolveClientId, resetProgress)

export default router
