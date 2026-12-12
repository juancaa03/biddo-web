import { getLanding } from '@/content'
import { site } from '@/content/site'
import type { VariantId } from '@/content/types'
import { Suspense } from 'react'
import { Comparison } from './Comparison'
import { Faq } from './Faq'
import { FinalCta } from './FinalCta'
import { Footer } from './Footer'
import { Hero } from './Hero'
import { Hook } from './Hook'
import { LeadFormProvider } from './lead/LeadForm'
import { OutreachStrip } from './OutreachStrip'
import { Price } from './Price'
import { Problem } from './Problem'
import { Proposal } from './Proposal'
import { Scene } from './scene/Scene'
import { Split } from './Split'
import { SiteHeader } from './SiteHeader'

/**
 * Misma landing para `/` y `/oferta`; solo cambia la etiqueta de variante.
 * `searchParams` solo se lee dentro de `OutreachStrip` (Suspense): el resto sigue siendo estático.
 */
export function Landing({
  variant,
  searchParams,
}: {
  variant: VariantId
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const content = getLanding()

  return (
    <LeadFormProvider
      form={content.form}
      variant={variant}
      contactEmail={site.contactEmail}
    >
      <SiteHeader cta={content.hero.cta} />
      <Suspense fallback={null}>
        <OutreachStrip searchParams={searchParams} />
      </Suspense>
      <main>
        <Hero content={content} />
        <Hook hook={content.hook} />
        <Problem content={content.problem} />
        <Proposal content={content.proposal} />
        <Comparison content={content.comparison} />
        <Scene />
        <Split content={content.split} />
        <Price content={content.price} />
        <Faq content={content.faq} />
        <FinalCta content={content.finalCta} />
      </main>
      <Footer footer={content.footer} />
    </LeadFormProvider>
  )
}
