import { env } from '../config/env.js'
import { clearLoginAttempts } from '../middlewares/loginRateLimit.js'
import {
  serializeClearCookie,
  serializeSessionCookie,
  signToken,
  verifyPassword,
} from '../utils/auth.js'

function credentialsConfigured() {
  return Boolean(env.auth.secret && (env.admin.passwordHash || env.admin.password))
}

export function login(req, res) {
  const { username, password } = req.body || {}

  if (typeof username !== 'string' || typeof password !== 'string') {
    res.status(400).json({ ok: false, error: 'Usuario y contraseña son obligatorios.' })
    return
  }

  if (!credentialsConfigured()) {
    res.status(503).json({
      ok: false,
      error: 'Autenticación no configurada: define AUTH_SECRET y ADMIN_PASSWORD_HASH (o ADMIN_PASSWORD).',
    })
    return
  }

  const userOk = username.trim().toLowerCase() === env.admin.username.toLowerCase()
  const passOk = verifyPassword(password, env.admin.passwordHash || env.admin.password)

  // Same message for both failures: do not disclose which field was wrong.
  if (!userOk || !passOk) {
    res.status(401).json({ ok: false, error: 'Usuario o contraseña incorrectos.' })
    return
  }

  clearLoginAttempts(req)

  const user = { username: env.admin.username, role: 'admin' }
  const token = signToken(user, env.auth.secret, env.auth.tokenTtlSeconds)
  res.setHeader(
    'Set-Cookie',
    serializeSessionCookie(env.auth.cookieName, token, env.auth, env.auth.tokenTtlSeconds),
  )
  res.json({ ok: true, user })
}

export function me(req, res) {
  res.json({
    ok: true,
    user: { username: req.user.sub, role: req.user.role },
  })
}

export function logout(_req, res) {
  res.setHeader('Set-Cookie', serializeClearCookie(env.auth.cookieName, env.auth))
  res.json({ ok: true })
}
