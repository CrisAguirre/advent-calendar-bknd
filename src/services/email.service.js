import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { env } from '../config/env.js'
import { buildWelcomeEmail } from '../emails/welcomeEmail.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const outboxDir = join(__dirname, '..', '..', 'outbox')

function safeFileName(email) {
  return String(email || 'invitado')
    .toLowerCase()
    .replace(/[^a-z0-9@._-]/g, '_')
    .slice(0, 120)
}

async function savePreview(email, html) {
  await mkdir(outboxDir, { recursive: true })
  const path = join(outboxDir, `${safeFileName(email)}-bienvenida.html`)
  await writeFile(path, html, 'utf8')
  return path
}

/**
 * Accepts either `correo@dominio.com` or `Nombre <correo@dominio.com>` in
 * EMAIL_FROM, so the same value works for Brevo and Resend.
 */
function parseSender(value, fallbackName) {
  const raw = String(value || '').trim()
  const match = /^(.*?)\s*<([^>]+)>$/.exec(raw)
  if (match) {
    return {
      name: match[1].trim() || fallbackName,
      email: match[2].trim(),
    }
  }
  return { name: fallbackName, email: raw }
}

/**
 * Sends the welcome email through Brevo when configured, then Resend as a
 * fallback. Without an API key it writes a preview to outbox/ so the flow can
 * be reviewed locally.
 */
export async function sendWelcomeEmail({ email, name }) {
  if (!email) return { delivered: false, reason: 'missing-email' }

  const { subject, html, text } = buildWelcomeEmail({ email, name })

  if (env.email.brevoApiKey) {
    const sender = parseSender(env.email.from, env.email.fromName)
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': env.email.brevoApiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        sender,
        to: [{ email }],
        subject,
        htmlContent: html,
        textContent: text,
        ...(env.email.replyTo ? { replyTo: { email: env.email.replyTo } } : {}),
      }),
    })

    if (!response.ok) {
      const detail = await response.text().catch(() => '')
      throw new Error(`Brevo ${response.status}: ${detail.slice(0, 200)}`)
    }

    return { delivered: true, provider: 'brevo' }
  }

  if (!env.email.resendApiKey) {
    const previewPath = await savePreview(email, html)
    console.info(`[email] Sin BREVO_API_KEY/RESEND_API_KEY; vista previa guardada en ${previewPath}`)
    return { delivered: false, previewPath }
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.email.resendApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: env.email.from,
      to: [email],
      subject,
      html,
      text,
      ...(env.email.replyTo ? { reply_to: env.email.replyTo } : {}),
    }),
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw new Error(`Resend ${response.status}: ${detail.slice(0, 200)}`)
  }

  return { delivered: true, provider: 'resend' }
}
