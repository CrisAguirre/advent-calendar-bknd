import { buildWelcomeEmail } from '../emails/welcomeEmail.js'

export function previewWelcomeEmail(_req, res) {
  const { html } = buildWelcomeEmail({
    name: 'Invitado',
    email: 'invitado@ejemplo.com',
  })
  res.type('html').send(html)
}
