const WINDOW_MS = 15 * 60 * 1000
const MAX_ATTEMPTS = 6

// Small in-memory limiter; enough to stop casual brute force on a single admin
// account without adding a dependency or a store.
const attempts = new Map()

export function loginRateLimit(req, res, next) {
  const key = req.ip || req.socket.remoteAddress || 'unknown'
  const now = Date.now()
  const entry = attempts.get(key)

  if (!entry || entry.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS })
    next()
    return
  }

  entry.count += 1
  if (entry.count > MAX_ATTEMPTS) {
    res.status(429).json({
      ok: false,
      error: 'Demasiados intentos de acceso. Espera unos minutos y vuelve a intentarlo.',
    })
    return
  }

  next()
}

export function clearLoginAttempts(req) {
  const key = req.ip || req.socket.remoteAddress || 'unknown'
  attempts.delete(key)
}
