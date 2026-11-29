import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

/** scrypt hash in the portable format `scrypt$<saltHex>$<hashHex>`. */
export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(String(password), salt, 64).toString('hex')
  return `scrypt$${salt}$${hash}`
}

export function verifyPassword(password, stored) {
  if (typeof stored !== 'string' || !stored) return false

  if (stored.startsWith('scrypt$')) {
    const [, salt, hex] = stored.split('$')
    if (!salt || !hex) return false
    const expected = Buffer.from(hex, 'hex')
    const actual = scryptSync(String(password), salt, expected.length)
    return expected.length === actual.length && timingSafeEqual(expected, actual)
  }

  // Plaintext fallback for local development only.
  const actual = Buffer.from(String(password))
  const expected = Buffer.from(stored)
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

export function signToken(user, secret, ttlSeconds) {
  const now = Math.floor(Date.now() / 1000)
  // Accept both shapes: the old `{ username }` and the current
  // `{ sub, id, name, role }` returned by tokenPayload().
  const payload = {
    sub: user.sub || user.username,
    id: user.id,
    name: user.name,
    role: user.role || 'user',
    iat: now,
    exp: now + ttlSeconds,
  }
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const signature = createHmac('sha256', secret).update(body).digest('base64url')
  return `${body}.${signature}`
}

export function verifyToken(token, secret) {
  if (typeof token !== 'string') return null
  const [body, signature] = token.split('.')
  if (!body || !signature) return null

  const expected = createHmac('sha256', secret).update(body).digest('base64url')
  const received = Buffer.from(signature)
  const wanted = Buffer.from(expected)
  if (received.length !== wanted.length || !timingSafeEqual(received, wanted)) {
    return null
  }

  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'))
    if (!payload.sub || !payload.exp || payload.exp <= Math.floor(Date.now() / 1000)) {
      return null
    }
    return payload
  } catch {
    return null
  }
}

export function getCookieValue(header, name) {
  if (!header) return null
  for (const part of header.split(';')) {
    const index = part.indexOf('=')
    if (index === -1) continue
    if (part.slice(0, index).trim() === name) {
      return part.slice(index + 1).trim()
    }
  }
  return null
}

export function serializeSessionCookie(name, token, auth, maxAge) {
  const secure = auth.secureCookies ? ' Secure;' : ''
  return `${name}=${token}; HttpOnly; Path=/; SameSite=${auth.sameSite}; Max-Age=${maxAge};${secure}`
}

export function serializeClearCookie(name, auth) {
  const secure = auth.secureCookies ? ' Secure;' : ''
  return `${name}=; HttpOnly; Path=/; SameSite=${auth.sameSite}; Max-Age=0;${secure}`
}
