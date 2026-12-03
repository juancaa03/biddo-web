/** Datos del sitio. Lo pendiente se marca [PENDIENTE]; nunca inventar datos legales. */
export const site = {
  name: 'biddo',
  /** Se define en .env (NEXT_PUBLIC_SITE_URL); cambia al conectar el dominio propio. */
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : 'http://localhost:3000'),
  contactEmail: 'contacto@biddo.es',
  price: { amount: 350, currency: 'EUR', display: '350 € + IVA' },
  survey: 'Encuesta de biddo a 39 pymes, noviembre 2026.',
} as const
