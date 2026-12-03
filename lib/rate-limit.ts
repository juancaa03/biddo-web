/**
 * Límite de peticiones por IP en memoria (ventana deslizante). Sin servicios externos ni
 * almacenamiento de IPs: solo viven en memoria el tiempo de la ventana.
 *
 * Límite honesto: en serverless cada instancia tiene su propia memoria, así que el límite
 * efectivo puede multiplicarse por el número de instancias activas. Frena bots simples y
 * ráfagas; no sustituye a un WAF (Vercel Firewall) si hay un ataque serio.
 */
const hits = new Map<string, number[]>()
const MAX_KEYS = 5_000

export function rateLimit(
  key: string,
  { limit, windowMs }: { limit: number; windowMs: number },
): { ok: true } | { ok: false; retryAfterSeconds: number } {
  const now = Date.now()

  if (hits.size > MAX_KEYS) {
    for (const [k, times] of hits) {
      if (times.every((t) => now - t >= windowMs)) hits.delete(k)
    }
  }

  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
  if (recent.length >= limit) {
    hits.set(key, recent)
    return {
      ok: false,
      retryAfterSeconds: Math.ceil((recent[0] + windowMs - now) / 1000),
    }
  }
  recent.push(now)
  hits.set(key, recent)
  return { ok: true }
}

/** IP del cliente. En Vercel, `x-real-ip`/`x-forwarded-for` los fija la plataforma. */
export function clientIp(request: Request): string | null {
  return (
    request.headers.get('x-real-ip') ??
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    null
  )
}
