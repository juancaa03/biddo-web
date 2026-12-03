import { getLanding } from '@/content'
import type { VariantId } from '@/content/types'
import { FinalCta } from './FinalCta'
import { Footer } from './Footer'
import { Hero } from './Hero'
import { Hook } from './Hook'
import { Scene } from './scene/Scene'
import { SiteHeader } from './SiteHeader'

/** Misma landing para las tres rutas; solo cambia el contenido (A o B) y la variante. */
export function Landing({ variant }: { variant: VariantId }) {
  const content = getLanding(variant)

  return (
    <>
      <SiteHeader cta={content.hero.cta} />
      <main>
        <Hero content={content} />
        <Hook hook={content.hook} />
        <Scene scope={content.scope} />
        <FinalCta content={content.finalCta} />
      </main>
      <Footer footer={content.footer} />
    </>
  )
}
