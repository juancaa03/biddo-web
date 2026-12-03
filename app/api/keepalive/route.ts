import { timingSafeEqual } from 'node:crypto'
import { NextResponse } from 'next/server'
import { alertFailure } from '@/lib/alerts'
import { supabaseConfig, supabaseHeaders } from '@/lib/supabase'

/**
 * Cron diario de Vercel (ver vercel.json): una consulta mínima a Supabase para que el plan Free
 * no se pause por inactividad. Solo lo puede llamar Vercel: envía `Authorization: Bearer
 * $CRON_SECRET`. Sin CRON_SECRET definido, responde 401 (falla cerrado).
 */
function authorized(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  const sent = Buffer.from(request.headers.get('authorization') ?? '')
  const expected = Buffer.from(`Bearer ${secret}`)
  return sent.length === expected.length && timingSafeEqual(sent, expected)
}

export async function GET(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  const config = supabaseConfig()
  if (!config) {
    await alertFailure('Keep-alive de Supabase fallido', 'Faltan variables de Supabase')
    return NextResponse.json({ error: 'server' }, { status: 503 })
  }

  try {
    // Consulta ligera: una sola fila, solo el id (no se devuelve ni se registra ningún dato).
    const res = await fetch(`${config.url}/rest/v1/leads?select=id&limit=1`, {
      headers: supabaseHeaders(config.key),
      signal: AbortSignal.timeout(10_000),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return NextResponse.json({ ok: true })
  } catch (error) {
    await alertFailure(
      'Keep-alive de Supabase fallido',
      error instanceof Error ? error.message : 'error desconocido',
    )
    return NextResponse.json({ error: 'server' }, { status: 502 })
  }
}
