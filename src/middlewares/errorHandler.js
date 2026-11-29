export function notFoundHandler(req, res) {
  res.status(404).json({
    ok: false,
    error: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
  })
}

export function errorHandler(err, _req, res, _next) {
  let status = err.status || 500
  let message = err.message || 'Error interno del servidor'

  if (err.name === 'ValidationError' || err.name === 'CastError') {
    status = 400
    message = err.message
  }

  res.status(status).json({
    ok: false,
    error: message,
  })
}
