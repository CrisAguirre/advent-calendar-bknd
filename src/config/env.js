import dotenv from 'dotenv'

dotenv.config()

const nodeEnv = process.env.NODE_ENV || 'development'
const allowedOrigins =
  process.env.FRONTEND_URL ||
  process.env.CORS_ORIGIN ||
  'http://localhost:5173'

export const env = {
  port: Number(process.env.PORT) || 4000,
  nodeEnv,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/advent_calendar',
  // FRONTEND_URL takes precedence so Vercel can call the API with credentials.
  frontendUrl: allowedOrigins,
  corsOrigin: allowedOrigins,
  admin: {
    username: process.env.ADMIN_USER || 'admin',
    // Prefer a scrypt hash (see `npm run hash:password`). Plaintext is a
    // convenience fallback for local development only.
    passwordHash: process.env.ADMIN_PASSWORD_HASH || '',
    password: process.env.ADMIN_PASSWORD || '',
  },
  auth: {
    secret:
      process.env.AUTH_SECRET ||
      (nodeEnv === 'production' ? '' : 'dev-only-secret-change-me'),
    tokenTtlSeconds: Number(process.env.AUTH_TOKEN_TTL || 60 * 60 * 8),
    cookieName: 'advent_session',
    // Cross-site (Vercel -> Render) needs SameSite=None + Secure.
    secureCookies: nodeEnv === 'production',
    sameSite: nodeEnv === 'production' ? 'none' : 'lax',
  },
  email: {
    brevoApiKey: process.env.BREVO_API_KEY || '',
    resendApiKey: process.env.RESEND_API_KEY || '',
    from: process.env.EMAIL_FROM || 'bienvenida@reinodelorien.com',
    fromName: process.env.EMAIL_FROM_NAME || 'Reino de Lorien',
    replyTo: process.env.EMAIL_REPLY_TO || '',
  },
}
