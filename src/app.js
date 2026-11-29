import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'
import { env } from './config/env.js'
import apiRouter from './routes/index.js'
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js'

const app = express()

// Behind a reverse proxy (Vercel/Render/Fly) trust the first hop.
app.set('trust proxy', 1)
app.disable('x-powered-by')

app.use(helmet())

// The SPA is served from Vercel and the API from Render (and Vercel preview
// URLs change per deploy). Reflect the request origin so preflight succeeds for
// any frontend URL. Auth uses a Bearer token instead of ambient cookies, so no
// origin can ride a browser cookie: credentials are intentionally disabled.
app.use(cors({ origin: true, credentials: false }))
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
