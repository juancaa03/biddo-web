import type { CSSProperties } from 'react'
import type { LandingContent } from '@/content/types'
import { CtaButton } from './lead/CtaButton'
import { HeroEnvelopes } from './hero/HeroEnvelopes'
import { HeroHeadline } from './HeroHeadline'

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties

export function Hero({ content }: { content: LandingContent }) {
  const { eyebrow, hero, scope } = content

  return (
    <section
      id="hero"
      className="relative mx-auto grid max-w-6xl gap-12 px-4 pt-6 pb-16 md:px-8 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16 lg:pt-14 lg:pb-28"
    >
      <div>
        <p className="text-muted flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
          <span>{eyebrow.audience}</span>
        </p>
        <HeroHeadline
          value={hero.headline}
          className="mt-6 text-[clamp(2.25rem,9.6vw,4.5rem)] leading-[1.03] font-medium tracking-[-0.04em] max-sm:pr-[26%] lg:text-[clamp(3.25rem,5.4vw,5rem)]"
        />
        <p
          className="rise text-muted mt-6 max-w-[34ch] text-lg leading-relaxed sm:text-xl"
          style={delay(450)}
        >
          {hero.sub}
        </p>
        <div
          className="rise mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5"
          style={delay(560)}
        >
          <CtaButton variant="marker" className="px-8 py-4 text-base">
            {hero.cta}
          </CtaButton>
          <span className="text-muted text-sm">{hero.priceNote}</span>
        </div>
      </div>

      <HeroEnvelopes scope={scope} />
    </section>
  )
}
