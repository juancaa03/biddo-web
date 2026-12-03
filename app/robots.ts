import type { MetadataRoute } from 'next'
import { site } from '@/content/site'

/**
 * Pre-lanzamiento (`site.indexable === false`): Disallow total.
 * Al lanzar: permite buscadores y bots de IA y publica el sitemap (ver CLAUDE.md).
 * `/memoria` y `/oferta` NO se bloquean aquí: su noindex se lee por metadata.
 */
export default function robots(): MetadataRoute.Robots {
  if (!site.indexable) return { rules: { userAgent: '*', disallow: '/' } }
  return {
    rules: [
      {
        userAgent: [
          'Googlebot',
          'Bingbot',
          'GPTBot',
          'OAI-SearchBot',
          'ClaudeBot',
          'PerplexityBot',
        ],
        allow: '/',
      },
      { userAgent: '*', allow: '/' },
    ],
    sitemap: `${site.url}/sitemap.xml`,
  }
}
