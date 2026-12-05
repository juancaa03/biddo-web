type Plausible = (event: string, options?: { props?: Record<string, string> }) => void

declare global {
  interface Window {
    plausible?: Plausible
  }
}

/** Mismo formato que valida el servidor para `?c=` (`lib/outreach.ts`). */
const SLUG = /^[a-z0-9-]{3,40}$/

/** Slug de outreach de la URL actual (`?c=<slug>`), o null si no hay o no tiene el formato esperado. */
export function outreachSlug(): string | null {
  const c = new URLSearchParams(window.location.search).get('c')?.toLowerCase()
  return c && SLUG.test(c) ? c : null
}

/**
 * Eventos de Plausible (objetivos en el panel: `cta_click`, `form_open`, `lead_submit`).
 * La variante no hace falta como propiedad: cada evento lleva la URL de la página
 * (`/`, `/memoria`, `/oferta`), así que se filtra por página.
 * Con `?c=<slug>` válido, el evento lleva la propiedad personalizada `slug`; sin slug, no se envía
 * ninguna propiedad. (El pageview la recibe por `customProperties` en `components/Analytics.tsx`.)
 */
export function track(event: 'cta_click' | 'form_open' | 'lead_submit') {
  const slug = outreachSlug()
  if (slug) window.plausible?.(event, { props: { slug } })
  else window.plausible?.(event)
}
