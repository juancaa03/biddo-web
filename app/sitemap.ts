import type { MetadataRoute } from 'next'
import { site } from '@/content/site'

/**
 * Solo `/` (indexable). `/oferta` no va nunca.
 * Pre-lanzamiento (`site.indexable === false`) el sitemap sale vacío.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  if (!site.indexable) return []
  return [{ url: site.url }]
}
