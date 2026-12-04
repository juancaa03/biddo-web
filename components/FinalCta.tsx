import type { LandingContent } from '@/content/types'
import { CtaButton } from './lead/CtaButton'
import { Headline } from './Headline'

/** Cierre de la página: titular, texto y el CTA principal. */
export function FinalCta({ content }: { content: LandingContent['finalCta'] }) {
  return (
    <section id="apuntate" className="border-line border-t">
      <div className="mx-auto max-w-6xl px-4 py-20 md:px-8 md:py-32">
        <Headline
          value={content.headline}
          stacked
          className="text-[clamp(2.25rem,8.5vw,4.5rem)] leading-[1.03] font-medium tracking-[-0.04em]"
        />
        <p className="text-muted mt-6 max-w-[40ch] text-lg leading-relaxed sm:text-xl">
          {content.text}
        </p>
        <p className="text-muted mt-2 max-w-[40ch] text-base leading-relaxed">
          {content.note}
        </p>
        <div className="mt-8">
          <CtaButton variant="marker" className="px-8 py-4 text-base">
            {content.cta}
          </CtaButton>
        </div>
      </div>
    </section>
  )
}
