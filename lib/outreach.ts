import 'server-only'
import data from '@/content/outreach.json'
import { businessDaysUntil, MIN_BUSINESS_DAYS } from '@/lib/business-days'

/**
 * Personalización ligera para outreach en frío (`?c=<slug>`). Los datos viven en
 * `content/outreach.json` y SOLO se leen en servidor: al navegador solo llega el texto de la
 * franja del slug recibido, nunca el JSON.
 */
export type TenderEntry = {
  empresa: string
  licitacion: string
  organo: string
  /** ISO con zona horaria. */
  cierre: string
  sector: string
}

/** Canal «recurrentes» (slug `r-…`): empresa que licita a menudo, sin licitación concreta. */
export type RecurrentEntry = { empresa: string; tipo: 'recurrente' }

export type OutreachEntry = TenderEntry | RecurrentEntry

const SLUG = /^[a-z0-9-]{3,40}$/

/** Entrada del slug, o null si no existe (o no tiene el formato esperado). */
export function findOutreach(slug: unknown): OutreachEntry | null {
  if (typeof slug !== 'string' || !SLUG.test(slug)) return null
  if (!Object.hasOwn(data, slug)) return null
  return (data as unknown as Record<string, OutreachEntry>)[slug]
}

export type OutreachState = 'open' | 'late' | 'closed' | 'recurrent'

/**
 * Entrada del slug y su estado: `open` (quedan al menos 8 días hábiles hasta el cierre), `late`
 * (cierra en menos de 8: no se acepta) o `closed` (ya ha cerrado). Las entradas `recurrente` no
 * tienen cierre: estado `recurrent`, nunca caducan. `OUTREACH_NOW` solo lo usan los tests.
 */
export function outreachFor(
  slug: unknown,
):
  | { entry: TenderEntry; state: 'open' | 'late' | 'closed' }
  | { entry: RecurrentEntry; state: 'recurrent' }
  | null {
  const entry = findOutreach(slug)
  if (!entry) return null
  if ('tipo' in entry) return { entry, state: 'recurrent' }
  const now = process.env.OUTREACH_NOW ? new Date(process.env.OUTREACH_NOW) : new Date()
  const close = new Date(entry.cierre)
  if (close.getTime() <= now.getTime()) return { entry, state: 'closed' }
  const state = businessDaysUntil(now, close) >= MIN_BUSINESS_DAYS ? 'open' : 'late'
  return { entry, state }
}

/** "28 de diciembre", en hora de Madrid. */
export function formatCierre(entry: TenderEntry) {
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'long',
    timeZone: 'Europe/Madrid',
  }).format(new Date(entry.cierre))
}
