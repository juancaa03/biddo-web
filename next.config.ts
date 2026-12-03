import type { NextConfig } from 'next'
import { site } from './content/site'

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
    // Pre-lanzamiento: noindex en todo el sitio por cabecera (cubre cualquier recurso).
    if (!site.indexable) {
      return [
        {
          source: '/:path*',
          headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
        },
      ]
    }
    // Ya indexable: solo `/` se indexa. Las rutas de campaña y las legales, siempre noindex.
    return ['/memoria', '/oferta', '/aviso-legal', '/privacidad'].map((source) => ({
      source,
      headers: [{ key: 'X-Robots-Tag', value: 'noindex, follow' }],
    }))
  },
  async redirects() {
    // www → dominio sin www (redundante con el ajuste de Domains en Vercel; no estorba).
    return [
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
