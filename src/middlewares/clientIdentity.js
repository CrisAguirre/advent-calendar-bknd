const CLIENT_ID_PATTERN = /^[A-Za-z0-9_-]{8,64}$/

/**
 * Resolves the scope used to store calendar progress.
 *
 * - Authenticated sessions share one scope per user (`user:<id>`), so
 *   the same account sees the same progress on every device.
 * - Anonymous requests keep the old per-browser `x-client-id` scope.
 * - A valid anonymous id from an authenticated request is kept as
 *   `req.legacyUserId` so existing progress can be migrated once.
 */
export function resolveClientId(req, res, next) {
  const raw = req.get('x-client-id') || req.query.clientId
  const rawIsValid = typeof raw === 'string' && CLIENT_ID_PATTERN.test(raw)

  if (req.user?.id) {
    // Registered users get one stable scope across all their devices.
    req.userId = `user:${req.user.id}`
    req.legacyUserId = rawIsValid ? raw : null
    // Previous deploy stored the shared admin progress under `admin:<sub>`.
    req.previousUserId = req.user.sub ? `admin:${req.user.sub}` : null
    next()
    return
  }

  if (req.user?.sub) {
    // Legacy env-configured account (token without a database id).
    req.userId = `admin:${req.user.sub}`
    req.legacyUserId = rawIsValid ? raw : null
    next()
    return
  }

  if (!rawIsValid) {
    res.status(400).json({
      ok: false,
      error:
        'Identificador de cliente inválido. Envía el header "x-client-id" con 8-64 caracteres alfanuméricos.',
    })
    return
  }

  req.userId = raw
  req.legacyUserId = null
  next()
}
