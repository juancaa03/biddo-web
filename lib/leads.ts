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
  /** Teléfono (opcional), ya normalizado (dígitos, espacios y `+` inicial). */
  phone?: string
  /** Enlace a la licitación (opcional), ya normalizado (http/https). */
  tender_url?: string
  /** Enlace personalizado de outreach (`?c=`); el servidor solo lo guarda si existe. */
  outreach_slug?: string
  /** Honeypot: los humanos no lo ven ni lo rellenan. */
  website?: string
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const isEmail = (v: string) => v.length <= 254 && EMAIL.test(v)

/**
 * Teléfono: solo dígitos, espacios y un `+` inicial, con 9–15 dígitos. Devuelve el teléfono
 * limpio (espacios colapsados) o `undefined` si no es válido.
 */
export function normalizePhone(v: unknown): string | undefined {
  if (typeof v !== 'string') return undefined
  const s = v.trim().replace(/ +/g, ' ')
  if (!/^\+?[\d ]+$/.test(s)) return undefined
  const digits = s.replace(/\D/g, '').length
  return digits >= 9 && digits <= 15 ? s : undefined
}

/**
 * Enlace a la licitación: añade `https://` si falta y exige un http(s) válido de hasta 500
 * caracteres. Devuelve `undefined` si no es válido.
 */
export function normalizeTenderUrl(v: unknown): string | undefined {
  if (typeof v !== 'string') return undefined
  let s = v.trim()
  if (!s || s.length > 500 || /\s/.test(s)) return undefined
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = `https://${s}`
  try {
    const u = new URL(s)
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return undefined
    if (!u.hostname.includes('.')) return undefined
    return u.href.length <= 500 ? u.href : undefined
  } catch {
    return undefined
  }
}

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
      // Opcionales: si no son válidos se ignoran (no se pierde la solicitud por eso).
      phone: normalizePhone(r.phone),
      // Opcional: si no es un enlace válido se ignora (no se pierde la solicitud por eso).
      tender_url: normalizeTenderUrl(r.tender_url),
      outreach_slug: clip(r.outreach, 40)?.toLowerCase(),
      website: clip(r.website, 200),
    },
  }
}
