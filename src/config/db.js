import mongoose from 'mongoose'
import { env } from './env.js'

/**
 * Establishes and monitors the Mongoose connection to MongoDB.
 */
export async function connectDB() {
  mongoose.connection.on('connected', () => {
    console.log(`[MongoDB] Conectado a ${mongoose.connection.name}`)
  })

  mongoose.connection.on('error', (err) => {
    console.error('[MongoDB] Error de conexión:', err.message)
  })

  mongoose.connection.on('disconnected', () => {
    console.warn('[MongoDB] Conexión cerrada')
  })

  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 5000,
  })
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close()
  }
}
