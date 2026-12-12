import type { NextConfig } from 'next'
import { site } from './content/site'

/**
 * Cabeceras de seguridad. CSP solo en producción (el modo desarrollo necesita `unsafe-eval`).
 * - `script-src 'unsafe-inline'`: Next.js incrusta scripts en línea (carga de la hidratación y
 *   los datos RSC) y no usamos nonces para mantener las páginas estáticas.
 * - `style-src 'unsafe-inline'`: GSAP y React escriben estilos en línea (transform, etc.).
 * - plausible.io: script de analítica y envío de eventos (`connect-src`).
 */
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://plausible.io",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' https://plausible.io",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ')

const securityHeaders = [
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value:
      'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=(), browsing-topics=()',
  },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  ...(process.env.NODE_ENV === 'production'
    ? [{ key: 'Content-Security-Policy', value: csp }]
    : []),
]

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  async headers() {
    const all = { source: '/:path*', headers: securityHeaders }
    // Pre-lanzamiento: noindex en todo el sitio por cabecera (cubre cualquier recurso).
    if (!site.indexable) {
      return [
        all,
        {
          source: '/:path*',
          headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
        },
      ]
    }
    // Ya indexable: solo `/` se indexa. Las rutas de campaña y las legales, siempre noindex.
    return [
      all,
      // Cualquier URL con ?c= (outreach personalizado): noindex; el canonical de `/` ya apunta a `/`.
      {
        source: '/:path*',
        has: [{ type: 'query' as const, key: 'c' }],
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, follow' }],
      },
      ...['/oferta', '/aviso-legal', '/privacidad'].map((source) => ({
        source,
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, follow' }],
      })),
    ]
  },
  async redirects() {
    return [
      // /memoria ya no existe: redirige a la portada (conserva ?utm_… y ?c=).
      { source: '/memoria', destination: '/', permanent: true },
      // www → dominio sin www (redundante con el ajuste de Domains en Vercel; no estorba).
      {
        source: '/:path*',
        has: [{ type: 'host', value: `www.${site.domain}` }],
        destination: `https://${site.domain}/:path*`,
        permanent: true,
      },
    ]
  },
}

export default nextConfig
