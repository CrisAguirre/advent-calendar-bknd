import { env } from '../config/env.js'
import { getCookieValue, verifyToken } from '../utils/auth.js'

export function requireAuth(req, res, next) {
  const token = getCookieValue(req.headers.cookie, env.auth.cookieName)
  const user = verifyToken(token, env.auth.secret)

  if (!user) {
    res.status(401).json({ ok: false, error: 'No autenticado. Inicia sesión para continuar.' })
    return
  }

  req.user = user
  next()
}

export function optionalAuth(req, _res, next) {
  const token = getCookieValue(req.headers.cookie, env.auth.cookieName)
  req.user = verifyToken(token, env.auth.secret)
  next()
}
