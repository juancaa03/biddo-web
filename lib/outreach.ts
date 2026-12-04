import 'server-only'
import data from '@/content/outreach.json'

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

/** Entrada del slug solo si la licitación sigue abierta (`OUTREACH_NOW` solo lo usan los tests). */
export function openOutreach(slug: unknown): OutreachEntry | null {
  const entry = findOutreach(slug)
  if (!entry) return null
  const now = process.env.OUTREACH_NOW ? new Date(process.env.OUTREACH_NOW) : new Date()
  return new Date(entry.cierre).getTime() > now.getTime() ? entry : null
}

/** "28 de diciembre", en hora de Madrid. */
export function formatCierre(entry: OutreachEntry) {
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'long',
    timeZone: 'Europe/Madrid',
  }).format(new Date(entry.cierre))
}
