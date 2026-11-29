import app from './app.js'
import { connectDB, disconnectDB } from './config/db.js'
import { env } from './config/env.js'

let server

async function startServer() {
  try {
    await connectDB()
  } catch (err) {
    console.error('[Server] No se pudo conectar a MongoDB:', err.message)
    process.exit(1)
  }

  server = app.listen(env.port, () => {
    console.log(`[Server] Escuchando en http://localhost:${env.port} (${env.nodeEnv})`)
  })
}

async function shutdown(signal) {
  console.log(`\n[Server] Recibido ${signal}, cerrando...`)
  if (server) {
    await new Promise((resolve) => {
      server.close(resolve)
    })
  }
  await disconnectDB()
  process.exit(0)
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))

startServer()
