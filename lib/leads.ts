/** Validación compartida (cliente y servidor) de una solicitud. Sin dependencias. */
export const VARIANTS = ['organico', 'oferta'] as const
/** `pedido`: pide una licitación. `aviso`: pide que le avisemos de la siguiente (outreach). */
export const KINDS = ['pedido', 'aviso'] as const

export type LeadInput = {
  kind: (typeof KINDS)[number]
  /** Contacto: al menos uno de los dos (email o teléfono). */
  email?: string
  phone?: string
  /** Licitación: enlace o número de expediente. Obligatoria en `pedido`; vacía en `aviso`. */
  tender?: string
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
 * Campo único «teléfono o email»: devuelve cuál de los dos es (o ninguno). Un texto con `@` solo
 * puede ser un email; si no, se intenta como teléfono.
 */
export function parseContact(v: unknown): { email?: string; phone?: string } | null {
  if (typeof v !== 'string') return null
  const s = v.trim()
  if (s.includes('@')) {
    const email = s.toLowerCase()
    return isEmail(email) ? { email } : null
  }
  const phone = normalizePhone(s)
  return phone ? { phone } : null
}

/**
 * Licitación: enlace o número de expediente, texto libre de 3 a 300 caracteres. Se quitan
 * saltos de línea y caracteres de control (el texto acaba en emails).
 */
export function normalizeTender(v: unknown): string | undefined {
  if (typeof v !== 'string') return undefined
  const s = v
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/ +/g, ' ')
    .trim()
  return s.length >= 3 && s.length <= 300 ? s : undefined
}

const clip = (v: unknown, max: number) =>
  typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : undefined

/** Devuelve la solicitud limpia o un código de error. */
export function parseLead(
  raw: unknown,
): { ok: true; lead: LeadInput } | { ok: false; error: 'invalid' } {
  if (!raw || typeof raw !== 'object') return { ok: false, error: 'invalid' }
  const r = raw as Record<string, unknown>
  const kind = KINDS.find((k) => k === (r.kind ?? 'pedido'))
  const variant = VARIANTS.find((v) => v === r.variant)
  if (!kind || !variant) return { ok: false, error: 'invalid' }
  const contact = parseContact(r.contact)
  if (!contact) return { ok: false, error: 'invalid' }
  const tender = normalizeTender(r.tender)
  if (kind === 'pedido' && !tender) return { ok: false, error: 'invalid' }
  return {
    ok: true,
    lead: {
      kind,
      ...contact,
      tender: kind === 'pedido' ? tender : undefined,
      variant,
      utm_source: clip(r.utm_source, 200),
      utm_medium: clip(r.utm_medium, 200),
      utm_campaign: clip(r.utm_campaign, 200),
      outreach_slug: clip(r.outreach, 40)?.toLowerCase(),
      website: clip(r.website, 200),
    },
  }
}
