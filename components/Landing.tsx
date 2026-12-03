import { getLanding } from '@/content'
import type { VariantId } from '@/content/types'
import { Hero } from './Hero'
import { Hook } from './Hook'
import { Scene } from './scene/Scene'
import { SiteHeader } from './SiteHeader'
import { StickyCta } from './StickyCta'

/** Misma landing para las tres rutas; solo cambia el contenido (A o B) y la variante. */
export function Landing({ variant }: { variant: VariantId }) {
  const content = getLanding(variant)

  return (
    <>
      <SiteHeader cta={content.hero.cta} />
      <main className="pb-20 md:pb-0">
        <Hero content={content} />
        <Hook hook={content.hook} />
        <Scene scope={content.scope} />
      </main>
      <StickyCta cta={content.hero.cta} priceNote={content.hero.priceNote} />
    </>
  )
}
