/** Datos del sitio. Lo pendiente se marca [PENDIENTE]; nunca inventar datos legales. */
export const site = {
  /**
   * ⚠️ PRE-LANZAMIENTO: mientras sea `false`, TODO el sitio lleva noindex (metadata, cabecera
   * X-Robots-Tag y robots.txt con Disallow). TAREA OBLIGATORIA antes de publicar: ponerlo en `true`
   * y revisar CLAUDE.md ("Antes de lanzar").
   */
  indexable: false,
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
  /** Versión del texto de privacidad que acepta cada lead (se guarda con el consentimiento). */
  privacyVersion: '2026-12-03.2',
  /** Datos del titular: NUNCA inventarlos. Rellenar cuando existan. */
  legal: {
    holder: '[PENDIENTE: nombre y apellidos]',
    taxId: '[PENDIENTE: DNI o NIE]',
    address: '[PENDIENTE: domicilio completo]',
  },
  /** Contacto adicional del titular (aviso legal). */
  linkedin: 'https://www.linkedin.com/in/juancamedinilla',
  price: { amount: 350, currency: 'EUR', display: '350 € + IVA' },
  survey: 'Encuesta de biddo a 39 pymes, noviembre 2026.',
} as const
