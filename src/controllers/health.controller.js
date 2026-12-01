import mongoose from 'mongoose'
import { env } from '../config/env.js'

const READY_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
}

export function getHealth(_req, res) {
  const dbState = READY_STATES[mongoose.connection.readyState] || 'unknown'
  res.json({
    ok: true,
    service: 'advent-calendar-bknd',
    database: dbState,
    email: env.email.brevoApiKey
      ? 'brevo'
      : env.email.resendApiKey
        ? 'resend'
        : 'not-configured',
    timestamp: new Date().toISOString(),
  })
}
