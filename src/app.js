import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'
import { env } from './config/env.js'
import apiRouter from './routes/index.js'
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js'

const app = express()

// Behind a reverse proxy (Vercel/Render/Fly) trust the first hop so rate
// limits and secure cookies see the real client IP.
app.set('trust proxy', 1)
app.disable('x-powered-by')

app.use(helmet())

const allowAllOrigins = env.corsOrigin === '*'
app.use(
  cors({
    origin: allowAllOrigins
      ? true
      : env.corsOrigin.split(',').map((origin) => origin.trim()),
    // Reflecting arbitrary origins with credentials is unsafe, so only enable
    // credentials when an explicit allow-list is configured.
    credentials: !allowAllOrigins,
  }),
)
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'))
app.use(express.json({ limit: '1mb' }))

app.get('/', (_req, res) => {
  res.json({
    ok: true,
    message: 'API Calendario de Adviento activa',
    health: '/api/health',
  })
})

app.use('/api', apiRouter)
app.use(notFoundHandler)
app.use(errorHandler)

export default app
