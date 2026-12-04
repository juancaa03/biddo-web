/** Validación compartida (cliente y servidor) de un lead. Sin dependencias. */
export const VARIANTS = ['organico', 'memoria', 'oferta'] as const
export const NEXT_TENDERS = ['este-mes', '1-3-meses', 'sin-fecha'] as const

export type LeadInput = {
  email: string
  next_tender: (typeof NEXT_TENDERS)[number]
  exclusivity: boolean
  privacy: boolean
  variant: (typeof VARIANTS)[number]
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  /** Enlace personalizado de outreach (`?c=`); el servidor solo lo guarda si existe. */
  outreach_slug?: string
  /** Honeypot: los humanos no lo ven ni lo rellenan. */
  website?: string
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const isEmail = (v: string) => v.length <= 254 && EMAIL.test(v)

const clip = (v: unknown, max: number) =>
  typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : undefined

/** Devuelve el lead limpio o un código de error. */
export function parseLead(
  raw: unknown,
): { ok: true; lead: LeadInput } | { ok: false; error: 'invalid' | 'privacy' } {
  if (!raw || typeof raw !== 'object') return { ok: false, error: 'invalid' }
  const r = raw as Record<string, unknown>
  const email = clip(r.email, 254)?.toLowerCase()
  if (!email || !isEmail(email)) return { ok: false, error: 'invalid' }
  if (r.privacy !== true) return { ok: false, error: 'privacy' }
  const variant = VARIANTS.find((v) => v === r.variant)
  if (!variant) return { ok: false, error: 'invalid' }
  const nextTender = NEXT_TENDERS.find((t) => t === r.next_tender)
  if (!nextTender) return { ok: false, error: 'invalid' }
  return {
    ok: true,
    lead: {
      email,
      next_tender: nextTender,
      exclusivity: r.exclusivity === true,
      privacy: true,
      variant,
      utm_source: clip(r.utm_source, 200),
      utm_medium: clip(r.utm_medium, 200),
      utm_campaign: clip(r.utm_campaign, 200),
      outreach_slug: clip(r.outreach, 40)?.toLowerCase(),
      website: clip(r.website, 200),
    },
  }
}
