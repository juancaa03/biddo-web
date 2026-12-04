import { NextResponse } from 'next/server'
import { alertFailure } from '@/lib/alerts'
import { parseLead } from '@/lib/leads'
import { findOutreach } from '@/lib/outreach'
import { clientIp, rateLimit } from '@/lib/rate-limit'
import { supabaseConfig, supabaseHeaders } from '@/lib/supabase'
import { site } from '@/content/site'

/**
 * Alta en la lista de espera. Inserta en Supabase (tabla `leads`) vía REST con la clave
 * secreta, que solo existe en el servidor. Duplicados (mismo email + variante) = éxito
 * silencioso. Honeypot relleno = éxito falso (no se guarda).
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

  let res: Response
  try {
    res = await fetch(`${config.url}/rest/v1/leads`, {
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
        // Solo si hay slug: así los altas normales no dependen de la columna nueva.
        ...(lead.outreach_slug ? { outreach_slug: lead.outreach_slug } : {}),
        privacy_accepted_at: new Date().toISOString(),
        privacy_version: site.privacyVersion,
      }),
      signal: AbortSignal.timeout(10_000),
    })
  } catch (error) {
    await alertFailure(
      'Fallo al guardar un lead',
      `Sin respuesta de Supabase (${error instanceof Error ? error.name : 'error'}), variante ${lead.variant}`,
      lead,
    )
    return NextResponse.json({ error: 'server' }, { status: 502 })
  }

  // 409 = ya estaba apuntado con esa variante (índice único): lo tratamos como éxito.
  if (res.ok || res.status === 409) return NextResponse.json({ ok: true })

  // Solo el código HTTP: el cuerpo de la respuesta podría incluir datos del lead.
  await alertFailure(
    'Fallo al guardar un lead',
    `Supabase respondió ${res.status}, variante ${lead.variant}`,
    lead,
  )
  return NextResponse.json({ error: 'server' }, { status: 502 })
}
