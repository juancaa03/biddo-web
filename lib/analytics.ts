type Plausible = (event: string, options?: { props?: Record<string, string> }) => void

declare global {
  interface Window {
    plausible?: Plausible
  }
}

/**
 * Eventos de Plausible (objetivos en el panel: `cta_click`, `lead_submit`).
 * La variante no hace falta como propiedad: cada evento lleva la URL de la página
 * (`/`, `/memoria`, `/oferta`), así que se filtra por página.
 */
export function track(event: 'cta_click' | 'lead_submit') {
  window.plausible?.(event)
}
