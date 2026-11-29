import mongoose from 'mongoose'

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
    timestamp: new Date().toISOString(),
  })
}
