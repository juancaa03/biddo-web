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

/** Líneas con los datos de la solicitud (aviso interno y copia de seguridad). */
function leadLines(lead: LeadInput) {
  return [
    `Tipo: ${lead.kind === 'aviso' ? 'aviso de la siguiente licitación' : 'pedido'}`,
    `Licitación: ${lead.tender ?? '-'}`,
    `Email: ${lead.email ?? '-'}`,
    `Teléfono: ${lead.phone ?? '-'}`,
    `Variante: ${lead.variant}`,
    `Enlace personalizado (c): ${lead.outreach_slug ?? '-'}`,
    `utm_source: ${lead.utm_source ?? '-'}`,
    `utm_medium: ${lead.utm_medium ?? '-'}`,
    `utm_campaign: ${lead.utm_campaign ?? '-'}`,
    `Fecha: ${new Date().toISOString()}`,
  ]
}

function leadBlock(lead: LeadInput) {
  return [
    '',
    'DATOS DE LA SOLICITUD (copia de seguridad: no se pudo guardar en Supabase)',
    ...leadLines(lead),
    `Información: se le informó de la política de privacidad (versión ${site.privacyVersion}) y de que tratamos sus datos para responder a esta solicitud`,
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
  const who = lead.email ?? lead.phone ?? ''
  try {
    await m.transport.sendMail({
      from: m.from,
      to: m.to,
      subject:
        lead.kind === 'aviso'
          ? `Aviso de siguiente licitación biddo: ${who}`
          : `Nueva solicitud biddo: ${who}`,
      text: [
        lead.kind === 'aviso'
          ? 'Alguien pide que le avisemos de la siguiente licitación (la suya cierra pronto o ya cerró).'
          : 'Nueva solicitud desde la web.',
        '',
        ...leadLines(lead),
        '',
        lead.kind === 'aviso'
          ? 'No se le ha prometido plazo: avísale cuando haya una licitación que encaje.'
          : 'Compromiso: contactar en menos de 24 h laborables para revisar el pliego y confirmar plazo y precio.',
      ].join('\n'),
    })
  } catch (error) {
    console.error('[alert] no se pudo enviar el aviso de solicitud nueva', error)
  }
}

/**
 * Confirmación a quien dejó su email en un pedido: «Hemos recibido tu solicitud para [licitación]…».
 * Texto plano y fijo (solo cambia la licitación, ya sin saltos de línea); responde a contacto@. No se
 * envía a quien dejó solo teléfono ni en los avisos. Nunca lanza: la solicitud ya está guardada.
 */
export async function confirmLead(lead: LeadInput) {
  if (lead.kind !== 'pedido' || !lead.email) return
  const m = mailer()
  if (!m) return
  try {
    await m.transport.sendMail({
      from: m.from.replace(/^biddo web </, 'biddo <'),
      replyTo: site.contactEmail,
      to: lead.email,
      subject: 'Hemos recibido tu solicitud',
      text: [
        `Hemos recibido tu solicitud para ${lead.tender}. Te contactamos en menos de 24 horas laborables.`,
        '',
        'biddo',
        site.contactEmail,
      ].join('\n'),
    })
  } catch (error) {
    console.error('[alert] no se pudo enviar la confirmación al solicitante', error)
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
