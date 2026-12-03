import type { MetadataRoute } from 'next'
import { site } from '@/content/site'

/**
 * Solo `/` (versión B, indexable). `/memoria` y `/oferta` no van nunca.
 * Pre-lanzamiento (`site.indexable === false`) el sitemap sale vacío.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  if (!site.indexable) return []
  return [{ url: site.url }]
}
