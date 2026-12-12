import 'server-only'
import data from '@/content/outreach.json'
import { businessDaysUntil, MIN_BUSINESS_DAYS } from '@/lib/business-days'

/**
 * Personalización ligera para outreach en frío (`?c=<slug>`). Los datos viven en
 * `content/outreach.json` y SOLO se leen en servidor: al navegador solo llega el texto de la
 * franja del slug recibido, nunca el JSON.
 */
export type OutreachEntry = {
  empresa: string
  licitacion: string
  organo: string
  /** ISO con zona horaria. */
  cierre: string
  sector: string
}

const SLUG = /^[a-z0-9-]{3,40}$/

/** Entrada del slug, o null si no existe (o no tiene el formato esperado). */
export function findOutreach(slug: unknown): OutreachEntry | null {
  if (typeof slug !== 'string' || !SLUG.test(slug)) return null
  if (!Object.hasOwn(data, slug)) return null
  return (data as Record<string, OutreachEntry>)[slug]
}

export type OutreachState = 'open' | 'late' | 'closed'

/**
 * Entrada del slug y su estado: `open` (quedan al menos 8 días hábiles hasta el cierre), `late`
 * (cierra en menos de 8: no se acepta) o `closed` (ya ha cerrado). `OUTREACH_NOW` solo lo usan
 * los tests.
 */
export function outreachFor(
  slug: unknown,
): { entry: OutreachEntry; state: OutreachState } | null {
  const entry = findOutreach(slug)
  if (!entry) return null
  const now = process.env.OUTREACH_NOW ? new Date(process.env.OUTREACH_NOW) : new Date()
  const close = new Date(entry.cierre)
  if (close.getTime() <= now.getTime()) return { entry, state: 'closed' }
  const state = businessDaysUntil(now, close) >= MIN_BUSINESS_DAYS ? 'open' : 'late'
  return { entry, state }
}

/** "28 de diciembre", en hora de Madrid. */
export function formatCierre(entry: OutreachEntry) {
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'long',
    timeZone: 'Europe/Madrid',
  }).format(new Date(entry.cierre))
}
