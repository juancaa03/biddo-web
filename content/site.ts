/** Datos del sitio. Nunca inventar datos legales: lo que no se sabe se deja sin definir. */
export const site = {
  /**
   * `true` = publicado: `/` indexable y canónica, robots abierto, sitemap, llms.txt y JSON-LD.
   * `false` = pre-lanzamiento: TODO el sitio con noindex (metadata, X-Robots-Tag y robots.txt con
   * Disallow). `/memoria`, `/oferta` y las páginas legales son siempre noindex. Ver CLAUDE.md.
   */
  indexable: true,
  name: 'biddo',
  /** Dominio de producción (www redirige aquí). */
  domain: 'biddo.es',
  /** Se define en .env (NEXT_PUBLIC_SITE_URL); cambia al conectar el dominio propio. */
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_ENV === 'production'
      ? 'https://biddo.es'
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : 'http://localhost:3000'),
  contactEmail: 'contacto@biddo.es',
  /** Script de Plausible específico del sitio (no es secreto). Solo se carga en producción. */
  plausibleScript: 'https://plausible.io/js/pa-PaEUUaPrvB6_thQdY-Ncb.js',
  /** Versión del texto de privacidad vigente al enviar cada lead (se guarda junto con la fecha de envío). */
  privacyVersion: '2026-12-12.1',
  /** Datos del titular: NUNCA inventarlos. Rellenar cuando existan. */
  legal: {
    holder: 'Juan Carlos Medinilla Alonso',
    /**
     * PENDIENTE (decisión de Juanca, 4/12): DNI/NIE y domicilio. Mientras no se definan, las
     * páginas legales no muestran esas líneas. En cuanto se rellenen, aparecen solas. Son
     * datos obligatorios (LSSI art. 10) y conviene completarlos cuanto antes.
     */
    taxId: undefined as string | undefined,
    address: undefined as string | undefined,
  },
  /** Contacto adicional del titular (aviso legal). */
  linkedin: 'https://www.linkedin.com/in/juancamedinilla',
  price: { amount: 350, currency: 'EUR', display: '350 € + IVA' },
} as const
