import { getLanding } from '@/content'
import type { VariantId } from '@/content/types'
import { Hero } from './Hero'
import { Hook } from './Hook'
import { HowItWorks } from './HowItWorks'
import { SiteHeader } from './SiteHeader'
import { StickyCta } from './StickyCta'

/** Misma landing para las tres rutas; solo cambia el contenido (A o B) y la variante. */
export function Landing({ variant }: { variant: VariantId }) {
  const content = getLanding(variant)

  return (
    <>
      <SiteHeader cta={content.hero.cta} />
      <main className="pb-24 md:pb-0">
        <Hero content={content} />
        <Hook hook={content.hook} />
        <HowItWorks how={content.how} scope={content.scope} />
      </main>
      <StickyCta cta={content.hero.cta} priceNote={content.hero.priceNote} />
    </>
  )
}
