import { after, NextResponse } from 'next/server'
import { alertFailure, notifyNewLead } from '@/lib/alerts'
import { parseLead } from '@/lib/leads'
import { findOutreach } from '@/lib/outreach'
import { clientIp, rateLimit } from '@/lib/rate-limit'
import { supabaseConfig, supabaseHeaders } from '@/lib/supabase'
import { site } from '@/content/site'

/**
 * Solicitud de oferta. Inserta en Supabase (tabla `leads`) vía REST con la clave
 * secreta, que solo existe en el servidor, y avisa por email a contacto@biddo.es de cada
 * solicitud. Un mismo email puede pedir varias licitaciones. Honeypot relleno = éxito falso (no se guarda).
 *
 * Antiabuso: solo mismo origen (los navegadores envían `Origin` en los POST), límite de peticiones
 * por IP en memoria (LEADS_RATE_LIMIT por LEADS_RATE_WINDOW_MS; 10 cada 10 min por defecto) y
 * cuerpo máximo de 4 kB.
 */
function sameOrigin(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin) return true // llamadas servidor a servidor (sin navegador)
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json({ error: 'forbidden' }, { status: 403 })

  const ip = clientIp(request)
  if (ip) {
    const limited = rateLimit(`leads:${ip}`, {
      limit: Number(process.env.LEADS_RATE_LIMIT ?? 10),
      windowMs: Number(process.env.LEADS_RATE_WINDOW_MS ?? 10 * 60 * 1000),
    })
    if (!limited.ok) {
      return NextResponse.json(
        { error: 'rate_limited' },
        { status: 429, headers: { 'Retry-After': String(limited.retryAfterSeconds) } },
      )
    }
  }

  const text = await request.text()
  if (text.length > 4_000) return NextResponse.json({ error: 'invalid' }, { status: 413 })

  let body: unknown
  try {
    body = JSON.parse(text)
  } catch {
    return NextResponse.json({ error: 'invalid' }, { status: 400 })
  }

  const parsed = parseLead(body)
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 })
  const { lead } = parsed
  if (lead.website) return NextResponse.json({ ok: true }) // bot
  // Solo se guardan slugs que existen en content/outreach.json (aunque la licitación ya haya cerrado).
  if (!findOutreach(lead.outreach_slug)) delete lead.outreach_slug

  const config = supabaseConfig()
  if (!config) {
    await alertFailure(
      'Fallo al guardar un lead',
      'Faltan SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY',
      lead,
    )
    return NextResponse.json({ error: 'server' }, { status: 503 })
  }

  const insert = (withOptional: boolean) =>
    fetch(`${config.url}/rest/v1/leads`, {
      method: 'POST',
      headers: supabaseHeaders(config.key, {
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      }),
      body: JSON.stringify({
        email: lead.email,
        next_tender: lead.next_tender,
        exclusivity: lead.exclusivity,
        variant: lead.variant,
        utm_source: lead.utm_source ?? null,
        utm_medium: lead.utm_medium ?? null,
        utm_campaign: lead.utm_campaign ?? null,
        // Solo si hay valor: así las solicitudes normales no dependen de las columnas nuevas.
        ...(lead.outreach_slug ? { outreach_slug: lead.outreach_slug } : {}),
        ...(withOptional && lead.phone ? { phone: lead.phone } : {}),
        ...(withOptional && lead.tender_url ? { tender_url: lead.tender_url } : {}),
        privacy_accepted_at: new Date().toISOString(),
        privacy_version: site.privacyVersion,
      }),
      signal: AbortSignal.timeout(10_000),
    })

  let res: Response
  try {
    res = await insert(true)
    // 400 con teléfono/enlace: casi seguro faltan las columnas `phone`/`tender_url`
    // (supabase/2026-12-05_pedidos.sql). No se pierde la solicitud: se guarda sin ellos y el
    // aviso por email lleva el teléfono y el enlace.
    if (res.status === 400 && (lead.phone || lead.tender_url)) {
      await alertFailure(
        'Solicitud guardada SIN teléfono/enlace',
        'Supabase rechazó las columnas phone/tender_url: ejecuta supabase/2026-12-05_pedidos.sql',
        lead,
      )
      res = await insert(false)
    }
  } catch (error) {
    await alertFailure(
      'Fallo al guardar un lead',
      `Sin respuesta de Supabase (${error instanceof Error ? error.name : 'error'}), variante ${lead.variant}`,
      lead,
    )
    return NextResponse.json({ error: 'server' }, { status: 502 })
  }

  // 409 solo ocurre si aún existe el índice único antiguo (email + variante): éxito silencioso.
  if (res.status === 409) return NextResponse.json({ ok: true })
  if (res.ok) {
    // Aviso por email de cada solicitud, tras responder: si falla, la solicitud ya está guardada.
    after(() => notifyNewLead(lead))
    return NextResponse.json({ ok: true })
  }

  // Solo el código HTTP: el cuerpo de la respuesta podría incluir datos del lead.
  await alertFailure(
    'Fallo al guardar un lead',
    `Supabase respondió ${res.status}, variante ${lead.variant}`,
    lead,
  )
  return NextResponse.json({ error: 'server' }, { status: 502 })
}
