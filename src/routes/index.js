import { Router } from 'express'
import { getMyProgress } from '../controllers/account.controller.js'
import { login, logout, me, register } from '../controllers/auth.controller.js'
import { previewWelcomeEmail } from '../controllers/email.controller.js'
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
import { optionalAuth, requireAuth } from '../middlewares/requireAuth.js'

const router = Router()

router.get('/health', getHealth)

// Common user authentication (no admin-only naming).
router.post('/auth/register', loginRateLimit, register)
router.post('/auth/login', loginRateLimit, login)
router.get('/auth/me', requireAuth, me)
router.post('/auth/logout', logout)

// Preview of the welcome email (no secrets, safe to share with design/sales).
router.get('/email-preview/welcome', previewWelcomeEmail)

// Only the signed-in user's own progress is exposed here.
router.get('/account/progress', requireAuth, resolveClientId, getMyProgress)
router.get('/admin/progress', requireAuth, resolveClientId, getMyProgress)

// Progress is scoped to the signed-in user when a Bearer token is present,
// and to the anonymous client id otherwise. optionalAuth must run first.
router.get('/progress', optionalAuth, resolveClientId, listProgress)
router.get('/progress/:themeId', optionalAuth, resolveClientId, getProgress)
router.put('/progress/:themeId', optionalAuth, resolveClientId, upsertProgress)
router.post('/progress/:themeId/unlock-day', optionalAuth, resolveClientId, unlockDay)
router.post('/progress/:themeId/unlock-book', optionalAuth, resolveClientId, unlockBook)
router.delete('/progress/:themeId', optionalAuth, resolveClientId, resetProgress)

export default router
