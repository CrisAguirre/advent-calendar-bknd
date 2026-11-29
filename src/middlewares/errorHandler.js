import { env } from '../config/env.js'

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

  if (err.code === 11000) {
    status = 409
    message = 'Ya existe un registro de progreso para este cliente y temática.'
  }

  // Never leak internal details (stack traces, driver messages) in production.
  if (status >= 500 && env.nodeEnv === 'production') {
    message = 'Error interno del servidor'
  }

  res.status(status).json({
    ok: false,
    error: message,
  })
}
