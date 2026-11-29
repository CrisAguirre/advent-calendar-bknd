const CLIENT_ID_PATTERN = /^[A-Za-z0-9_-]{8,64}$/

/**
 * Resolves the anonymous client identifier used to scope calendar progress.
 * Accepts the `x-client-id` header (preferred) or a `clientId` query param.
 */
export function resolveClientId(req, res, next) {
  const raw = req.get('x-client-id') || req.query.clientId

  if (typeof raw !== 'string' || !CLIENT_ID_PATTERN.test(raw)) {
    res.status(400).json({
      ok: false,
      error:
        'Identificador de cliente inválido. Envía el header "x-client-id" con 8-64 caracteres alfanuméricos.',
    })
    return
  }

  req.userId = raw
  next()
}
