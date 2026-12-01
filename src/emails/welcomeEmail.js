import { env } from '../config/env.js'

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function firstFrontendUrl() {
  return String(env.frontendUrl || 'http://localhost:5173')
    .split(',')[0]
    .trim()
    .replace(/\/+$/, '')
}

/**
 * Welcome email sent after a successful registration.
 * Table-based layout + inline CSS for broad email-client support.
 */
export function buildWelcomeEmail({ name = '', email = '' } = {}) {
  const frontend = firstFrontendUrl()
  const banner = `${frontend}/emails/bienvenida.png`
  const logo = `${frontend}/emails/logo.png`
  const homeShot = `${frontend}/emails/app-home.jpg`
  const albumShot = `${frontend}/emails/album-coleccionables.jpg`
  const figureShot = `${frontend}/emails/figura-1.jpg`
  const displayName = escapeHtml(name || email.split('@')[0] || 'coleccionista')
  const safeEmail = escapeHtml(email)
  const whatsapp = `https://wa.me/573137733408?text=${encodeURIComponent(
    'Hola, quiero información sobre las membresías de Reino de Lorien.',
  )}`

  const subject = 'Bienvenido a Reino de Lorien · tu calendario de adviento temático empieza aquí'

  const html = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${subject}</title>
  </head>
  <body style="margin:0;padding:0;background:#07050c;color:#f8fafc;font-family:Georgia,'Times New Roman',serif;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
      Bienvenido/a a Reino de Lorien: 25 cofres, álbum de coleccionables y membresías anuales para compartir en familia.
    </div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#07050c;padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#0d0712;border:1px solid #3b1d2a;border-radius:18px;overflow:hidden;">
            <tr>
              <td align="center" style="padding:24px 0 12px;background:#07050c;">
                <img src="${logo}" width="84" alt="Reino de Lorien" style="display:block;width:84px;height:auto;border:0;" />
              </td>
            </tr>
            <tr>
              <td style="padding:0;">
                <img src="${banner}" width="600" alt="Bienvenido a Reino de Lorien" style="display:block;width:100%;height:auto;border:0;" />
              </td>
            </tr>
            <tr>
              <td style="padding:28px 30px 8px;">
                <p style="margin:0 0 8px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#fbbf24;">Tu cuenta está lista</p>
                <h1 style="margin:0 0 12px;font-size:28px;line-height:1.2;color:#fff7ed;">Bienvenido/a, ${displayName}</h1>
                <p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#d8d4e8;">
                  Acabas de entrar a una experiencia digital de adviento: cada día abres un cofre,
                  descubres una reliquia y desbloqueas contenido para leer, escuchar y coleccionar.
                  Tu progreso queda guardado en tu cuenta para que lo encuentres en cualquier dispositivo.
                </p>
                <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#a8b3c7;">Cuenta registrada: <strong style="color:#fde68a;">${safeEmail}</strong></p>
              </td>
            </tr>

            <tr>
              <td style="padding:0 30px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#160b18;border:1px solid #3b1d2a;border-radius:14px;">
                  <tr>
                    <td style="padding:18px 20px;">
                      <h2 style="margin:0 0 10px;font-size:18px;color:#fde68a;">¿Qué encontrarás en el calendario?</h2>
                      <p style="margin:0 0 8px;font-size:14px;line-height:1.55;color:#d8d4e8;"><strong style="color:#fca5a5;">25 cofres:</strong> un día, una reliquia, una sorpresa.</p>
                      <p style="margin:0 0 8px;font-size:14px;line-height:1.55;color:#d8d4e8;"><strong style="color:#fca5a5;">Astronomía y Bristol:</strong> el cielo de 2027 y el almanaque tradicional.</p>
                      <p style="margin:0 0 8px;font-size:14px;line-height:1.55;color:#d8d4e8;"><strong style="color:#fca5a5;">Literatura:</strong> 25 obras clásicas con su portada y PDF descargable.</p>
                      <p style="margin:0;font-size:14px;line-height:1.55;color:#d8d4e8;"><strong style="color:#fca5a5;">Álbum de coleccionables:</strong> todas tus reliquias reunidas en un solo lugar.</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <tr>
              <td style="padding:26px 30px 0;">
                <h2 style="margin:0 0 6px;font-size:18px;color:#fde68a;">Así se ve la app</h2>
                <p style="margin:0 0 4px;font-size:13px;line-height:1.55;color:#a8b3c7;">
                  Un vistazo al inicio, al álbum de coleccionables y a la primera figura de Fortaleza Oscura.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:14px 30px 0;">
                <img src="${homeShot}" width="540" alt="Inicio de Reino de Lorien con los castillos temáticos" style="display:block;width:100%;max-width:540px;height:auto;border:0;border-radius:12px;" />
                <p style="margin:6px 0 0;font-size:12px;line-height:1.45;color:#a8b3c7;">Inicio · elige tu castillo temático</p>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 30px 0;">
                <img src="${albumShot}" width="540" alt="Álbum de coleccionables de Fortaleza Oscura" style="display:block;width:100%;max-width:540px;height:auto;border:0;border-radius:12px;" />
                <p style="margin:6px 0 0;font-size:12px;line-height:1.45;color:#a8b3c7;">Álbum de coleccionables · todas tus reliquias</p>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 30px 0;">
                <img src="${figureShot}" width="540" alt="Figura 1 de Fortaleza Oscura: Cáliz de Obsidiana" style="display:block;width:100%;max-width:540px;height:auto;border:0;border-radius:12px;" />
                <p style="margin:6px 0 0;font-size:12px;line-height:1.45;color:#a8b3c7;">Figura 1 · Cáliz de Obsidiana, la primera reliquia</p>
              </td>
            </tr>

            <tr>
              <td style="padding:26px 30px 0;">
                <h2 style="margin:0 0 8px;font-size:18px;color:#fde68a;">Membresías anuales</h2>
                <p style="margin:0 0 12px;font-size:13px;line-height:1.6;color:#a8b3c7;">
                  Tu cuenta ya está creada. Los castillos se desbloquean cuando activas tu membresía
                  por WhatsApp y confirmas el pago por transferencia bancaria.
                </p>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="padding:10px 0;border-bottom:1px solid #2b1622;font-size:14px;color:#f8fafc;"><strong>Lite</strong> · $15.000 / año<br /><span style="font-size:12px;color:#a8b3c7;">Fortaleza Oscura incluida. Puedes añadir castillos por $10.000 c/u y compartirlos por correo con quien quieras.</span></td>
                  </tr>
                  <tr>
                    <td style="padding:10px 0;border-bottom:1px solid #2b1622;font-size:14px;color:#f8fafc;"><strong>Personal</strong> · $50.000 / año<br /><span style="font-size:12px;color:#a8b3c7;">Todos los castillos en una cuenta personal, con el álbum de coleccionables completo.</span></td>
                  </tr>
                  <tr>
                    <td style="padding:10px 0;font-size:14px;color:#f8fafc;"><strong>Familiar</strong> · $100.000 / año<br /><span style="font-size:12px;color:#a8b3c7;">Todos los castillos y acceso compartido con hasta 5 correos para tus seres queridos.</span></td>
                  </tr>
                </table>
              </td>
            </tr>

            <tr>
              <td style="padding:22px 30px 0;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#160b18;border:1px solid #3b1d2a;border-radius:14px;">
                  <tr>
                    <td style="padding:16px 20px;">
                      <h3 style="margin:0 0 8px;font-size:16px;color:#fde68a;">Comparte los castillos con tus seres queridos</h3>
                      <ol style="margin:0;padding-left:18px;font-size:13px;line-height:1.7;color:#d8d4e8;">
                        <li>Escribe al WhatsApp <strong style="color:#bbf7d0;">+57 313 773 3408</strong> y elige tu plan anual.</li>
                        <li>Confirma el pago por transferencia bancaria.</li>
                        <li>Envíanos los correos de las personas con quienes quieres compartir: hasta 5 en Familiar, o los castillos adicionales de Lite.</li>
                        <li>Cada persona entra con su propia cuenta, abre los castillos compartidos y guarda su progreso por separado.</li>
                      </ol>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <tr>
              <td align="center" style="padding:24px 30px 8px;">
                <a href="${frontend}" style="display:inline-block;padding:13px 24px;border-radius:999px;background:#b45309;color:#fff7ed;font-size:15px;font-weight:bold;text-decoration:none;">Entrar a mi calendario</a>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:0 30px 24px;">
                <a href="${whatsapp}" style="display:inline-block;padding:11px 20px;border-radius:999px;border:1px solid #4ade80;color:#bbf7d0;font-size:13px;text-decoration:none;">Soporte y ventas por WhatsApp · +57 313 773 3408</a>
              </td>
            </tr>

            <tr>
              <td style="padding:18px 30px 26px;border-top:1px solid #2b1622;font-size:12px;line-height:1.55;color:#8b93a7;">
                Recibes este correo porque creaste una cuenta en Reino de Lorien.
                Si no fuiste tú, puedes ignorar este mensaje.<br />
                Reino de Lorien · Calendario de Adviento Temático · 25 días.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`

  const text = [
    `Bienvenido/a, ${name || email || 'coleccionista'}.`,
    'Tu cuenta de Reino de Lorien está lista.',
    'Cada día abres un cofre con una reliquia, astronomía, almanaque Bristol, literatura y coleccionables.',
    'Membresías anuales:',
    '- Lite $15.000: Fortaleza Oscura incluida; castillos adicionales por $10.000, compartibles por correo.',
    '- Personal $50.000: todos los castillos en una cuenta personal.',
    '- Familiar $100.000: todos los castillos y acceso compartido con hasta 5 correos.',
    'Comparte con tus seres queridos: elige el plan por WhatsApp, confirma el pago por transferencia, envíanos los correos y cada persona entra con su propia cuenta.',
    `Entra en ${frontend}`,
    'Soporte y ventas: +57 313 773 3408.',
  ].join('\n')

  return { subject, html, text }
}
