import { site } from '@/content/site'
import { landingJsonLd } from '@/lib/jsonld'

/** JSON-LD de `/`. No se emite mientras el sitio no sea indexable. */
export function JsonLd() {
  if (!site.indexable) return null
  // `<` escapado para que el JSON no pueda cerrar el <script>.
  const json = JSON.stringify(landingJsonLd()).replace(/</g, '\\u003c')
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
