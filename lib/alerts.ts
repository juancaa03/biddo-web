import nodemailer from 'nodemailer'
import { site } from '@/content/site'
import type { LeadInput } from '@/lib/leads'

/**
 * Aviso por email cuando algo importante falla (guardar un lead, mantener Supabase activo).
 * Usa SMTP de tu propio buzón (p. ej. Hostinger), sin cuentas ni DNS nuevos:
 *   ALERT_SMTP_HOST, ALERT_SMTP_PORT (465 = TLS), ALERT_SMTP_USER, ALERT_SMTP_PASS,
 *   ALERT_SMTP_FROM (opcional; por defecto, el usuario) y ALERT_EMAIL_TO (opcional;
 *   por defecto, el email de contacto).
 * Sin configurar, solo escribe en el log de Vercel.
 *
 * Datos personales: si falla el guardado de un lead, el email incluye los datos del lead (copia
 * de seguridad en el buzón del responsable, para poder contactarle igualmente; ver política de
 * privacidad). Esos avisos NO se limitan por tiempo (cada lead perdido cuenta) y los datos NUNCA
 * se escriben en el log de Vercel. Los demás avisos (p. ej. keep-alive) no llevan datos personales
 * y sí se limitan: uno cada 10 minutos por instancia.
 */
const THROTTLE_MS = Number(process.env.ALERT_THROTTLE_MS ?? 10 * 60 * 1000)
const SEND_TIMEOUT_MS = 8_000
let lastSent = 0

function leadBlock(lead: LeadInput) {
  return [
    '',
    'DATOS DE LA SOLICITUD (copia de seguridad: no se pudo guardar en Supabase)',
    `Email: ${lead.email}`,
    `Próxima licitación: ${lead.next_tender}`,
    `Exclusividad: ${lead.exclusivity ? 'sí' : 'no'}`,
    `Teléfono: ${lead.phone ?? '-'}`,
    `Enlace a la licitación: ${lead.tender_url ?? '-'}`,
    `Variante: ${lead.variant}`,
    `utm_source: ${lead.utm_source ?? '-'}`,
    `utm_medium: ${lead.utm_medium ?? '-'}`,
    `utm_campaign: ${lead.utm_campaign ?? '-'}`,
    `Enlace personalizado (c): ${lead.outreach_slug ?? '-'}`,
    `Fecha: ${new Date().toISOString()}`,
    `Consentimiento: aceptó la política de privacidad (versión ${site.privacyVersion}) y que le contactemos por esta solicitud`,
    'Cuando lo hayas recuperado (añadirlo a Supabase o contactarle), borra este email.',
  ]
}

/** Transporte SMTP y direcciones, o null si no hay SMTP configurado. */
function mailer() {
  const host = process.env.ALERT_SMTP_HOST
  if (!host) return null
  const port = Number(process.env.ALERT_SMTP_PORT ?? 465)
  const user = process.env.ALERT_SMTP_USER
  const pass = process.env.ALERT_SMTP_PASS
  return {
    transport: nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: user && pass ? { user, pass } : undefined,
      connectionTimeout: SEND_TIMEOUT_MS,
      socketTimeout: SEND_TIMEOUT_MS,
    }),
    from: `biddo web <${process.env.ALERT_SMTP_FROM ?? user ?? site.contactEmail}>`,
    to: process.env.ALERT_EMAIL_TO ?? site.contactEmail,
  }
}

/**
 * Aviso por email de CADA solicitud recibida (no solo de los fallos). Nunca lanza: si el aviso
 * falla, la solicitud ya está guardada. Sin SMTP configurado no hace nada. Los datos personales
 * solo van en el email al buzón del responsable, nunca en el log.
 */
export async function notifyNewLead(lead: LeadInput) {
  const m = mailer()
  if (!m) return
  try {
    await m.transport.sendMail({
      from: m.from,
      to: m.to,
      subject: `Nueva solicitud biddo: ${lead.email}`,
      text: [
        'Nueva solicitud desde la web.',
        '',
        `Email: ${lead.email}`,
        `Teléfono: ${lead.phone ?? '-'}`,
        `Próxima licitación: ${lead.next_tender}`,
        `Enlace a la licitación: ${lead.tender_url ?? '-'}`,
        `Exclusividad: ${lead.exclusivity ? 'sí' : 'no'}`,
        `Variante: ${lead.variant}`,
        `Enlace personalizado (c): ${lead.outreach_slug ?? '-'}`,
        `utm_source: ${lead.utm_source ?? '-'}`,
        `utm_medium: ${lead.utm_medium ?? '-'}`,
        `utm_campaign: ${lead.utm_campaign ?? '-'}`,
        `Fecha: ${new Date().toISOString()}`,
        '',
        'Compromiso: contactar en menos de 24 h laborables para revisar el pliego y confirmar plazo y precio.',
      ].join('\n'),
    })
  } catch (error) {
    console.error('[alert] no se pudo enviar el aviso de solicitud nueva', error)
  }
}

export async function alertFailure(kind: string, detail: string, lead?: LeadInput) {
  // Nunca datos personales en el log.
  console.error(`[alert] ${kind}: ${detail}`)

  const m = mailer()
  if (!m) return
  // Evita inundar el buzón si algo cae durante un rato (por instancia), salvo si lleva un lead.
  if (!lead) {
    if (Date.now() - lastSent < THROTTLE_MS) return
    lastSent = Date.now()
  }

  try {
    await m.transport.sendMail({
      from: m.from,
      to: m.to,
      subject: `[biddo] ${kind}`,
      text: [
        `Ha fallado algo en ${site.domain}.`,
        '',
        `Qué: ${kind}`,
        `Detalle: ${detail}`,
        `Cuándo: ${new Date().toISOString()}`,
        ...(lead ? leadBlock(lead) : []),
        '',
        'Revisa los logs en Vercel (proyecto → Logs) y el estado del proyecto en Supabase.',
        lead
          ? 'La persona vio un error y puede reintentar, pero conviene contactarla.'
          : 'Este aviso no incluye datos personales. Solo se envía uno cada 10 minutos por instancia.',
      ].join('\n'),
    })
  } catch (error) {
    console.error('[alert] no se pudo enviar el email de aviso', error)
  }
}
