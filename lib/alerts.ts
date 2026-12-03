import nodemailer from 'nodemailer'
import { site } from '@/content/site'

/**
 * Aviso por email cuando algo importante falla (guardar un lead, mantener Supabase activo).
 * Usa SMTP de tu propio buzón (p. ej. Hostinger), sin cuentas ni DNS nuevos:
 *   ALERT_SMTP_HOST, ALERT_SMTP_PORT (465 = TLS), ALERT_SMTP_USER, ALERT_SMTP_PASS,
 *   ALERT_SMTP_FROM (opcional; por defecto, el usuario) y ALERT_EMAIL_TO (opcional;
 *   por defecto, el email de contacto).
 * Sin configurar, solo escribe en el log de Vercel. El mensaje NUNCA incluye datos personales.
 */
const THROTTLE_MS = Number(process.env.ALERT_THROTTLE_MS ?? 10 * 60 * 1000)
const SEND_TIMEOUT_MS = 8_000
let lastSent = 0

export async function alertFailure(kind: string, detail: string) {
  console.error(`[alert] ${kind}: ${detail}`)

  const host = process.env.ALERT_SMTP_HOST
  if (!host) return
  // Evita inundar el buzón si algo cae durante un rato (por instancia).
  if (Date.now() - lastSent < THROTTLE_MS) return
  lastSent = Date.now()

  const port = Number(process.env.ALERT_SMTP_PORT ?? 465)
  const user = process.env.ALERT_SMTP_USER
  const pass = process.env.ALERT_SMTP_PASS
  const from = process.env.ALERT_SMTP_FROM ?? user ?? site.contactEmail
  const to = process.env.ALERT_EMAIL_TO ?? site.contactEmail

  try {
    const transport = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: user && pass ? { user, pass } : undefined,
      connectionTimeout: SEND_TIMEOUT_MS,
      socketTimeout: SEND_TIMEOUT_MS,
    })
    await transport.sendMail({
      from: `biddo web <${from}>`,
      to,
      subject: `[biddo] ${kind}`,
      text: [
        `Ha fallado algo en ${site.domain}.`,
        '',
        `Qué: ${kind}`,
        `Detalle: ${detail}`,
        `Cuándo: ${new Date().toISOString()}`,
        '',
        'Revisa los logs en Vercel (proyecto → Logs) y el estado del proyecto en Supabase.',
        'Si un lead vio el error, puede reintentar o escribirnos. Este aviso no incluye datos personales.',
        'Para no llenar el buzón, solo se envía un aviso cada 10 minutos por instancia.',
      ].join('\n'),
    })
  } catch (error) {
    console.error('[alert] no se pudo enviar el email de aviso', error)
  }
}
