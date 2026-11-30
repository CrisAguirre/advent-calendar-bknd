import { env } from '../config/env.js'
import { clearLoginAttempts } from '../middlewares/loginRateLimit.js'
import { User } from '../models/User.js'
import { sendWelcomeEmail } from '../services/email.service.js'
import { hashPassword, signToken, verifyPassword } from '../utils/auth.js'

function credentialsConfigured() {
  return Boolean(env.auth.secret && (env.admin.passwordHash || env.admin.password))
}

function tokenPayload(user) {
  return {
    sub: user.email || user.username,
    id: user.id,
    name: user.name || '',
    role: user.role || 'user',
  }
}

function issueToken(req, res, user, status = 200) {
  clearLoginAttempts(req)
  const token = signToken(tokenPayload(user), env.auth.secret, env.auth.tokenTtlSeconds)
  res.status(status).json({ ok: true, user: tokenPayload(user), token })
}

export async function register(req, res, next) {
  try {
    const { email, password, name } = req.body || {}

    if (typeof email !== 'string' || typeof password !== 'string') {
      res.status(400).json({ ok: false, error: 'Correo y contraseña son obligatorios.' })
      return
    }

    const normalizedEmail = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      res.status(400).json({ ok: false, error: 'Introduce un correo electrónico válido.' })
      return
    }

    if (password.length < 8) {
      res.status(400).json({ ok: false, error: 'La contraseña debe tener al menos 8 caracteres.' })
      return
    }

    const passwordHash = hashPassword(password)
    const user = await User.create({
      email: normalizedEmail,
      passwordHash,
      name: typeof name === 'string' ? name.trim().slice(0, 80) : '',
      role: 'user',
    })

    sendWelcomeEmail({ email: normalizedEmail, name: user.name }).catch((err) => {
      console.error('[email] No se pudo enviar la bienvenida:', err.message)
    })

    issueToken(req, res, { ...user.toObject(), id: user._id.toString() }, 201)
  } catch (err) {
    if (err.code === 11000) {
      res.status(409).json({ ok: false, error: 'Ya existe una cuenta con ese correo.' })
      return
    }
    if (err.name === 'ValidationError') {
      res.status(400).json({ ok: false, error: err.message })
      return
    }
    next(err)
  }
}

export async function login(req, res, next) {
  try {
    const { username, password } = req.body || {}
    const identifier = typeof username === 'string' ? username.trim().toLowerCase() : ''

    if (!identifier || typeof password !== 'string') {
      res.status(400).json({ ok: false, error: 'Correo y contraseña son obligatorios.' })
      return
    }

    if (!credentialsConfigured()) {
      res.status(503).json({
        ok: false,
        error: 'Autenticación no configurada: define AUTH_SECRET y ADMIN_PASSWORD_HASH (o ADMIN_PASSWORD).',
      })
      return
    }

    const dbUser = await User.findOne({ email: identifier }).lean()
    if (dbUser && verifyPassword(password, dbUser.passwordHash)) {
      issueToken(req, res, { ...dbUser, id: dbUser._id.toString() })
      return
    }

    // Initial account configured via environment variables.
    const isEnvUser = identifier === env.admin.username.toLowerCase()
    const envPassword = env.admin.passwordHash || env.admin.password
    if (isEnvUser && verifyPassword(password, envPassword)) {
      issueToken(req, res, {
        username: env.admin.username,
        name: 'Administrador',
        role: 'admin',
        id: 'env-admin',
      })
      return
    }

    res.status(401).json({ ok: false, error: 'Correo o contraseña incorrectos.' })
  } catch (err) {
    next(err)
  }
}

export function me(req, res) {
  res.json({
    ok: true,
    user: {
      email: req.user.sub,
      id: req.user.id,
      name: req.user.name || '',
      role: req.user.role || 'user',
    },
  })
}

export function logout(_req, res) {
  res.json({ ok: true })
}
