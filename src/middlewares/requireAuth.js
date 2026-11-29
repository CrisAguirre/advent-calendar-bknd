import { env } from '../config/env.js'
import { getCookieValue, verifyToken } from '../utils/auth.js'

function readToken(req) {
  const header = req.get('authorization') || ''
  if (header.startsWith('Bearer ')) return header.slice(7).trim()
  // Legacy fallback for sessions started before the Bearer-token switch.
  return getCookieValue(req.headers.cookie, env.auth.cookieName)
}

export function requireAuth(req, res, next) {
  const user = verifyToken(readToken(req), env.auth.secret)

  if (!user) {
    res.status(401).json({ ok: false, error: 'No autenticado. Inicia sesión para continuar.' })
    return
  }

  req.user = user
  next()
}

export function optionalAuth(req, _res, next) {
  req.user = verifyToken(readToken(req), env.auth.secret)
  next()
}
