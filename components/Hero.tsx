import type { CSSProperties } from 'react'
import type { LandingContent } from '@/content/types'
import { Button } from './Button'
import { EnvelopeMock } from './EnvelopeMock'
import { Headline } from './Headline'

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties

export function Hero({ content }: { content: LandingContent }) {
  const { eyebrow, hero, scope } = content

  return (
    <section className="mx-auto grid max-w-6xl gap-12 px-4 pt-6 pb-16 md:px-8 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16 lg:pt-14 lg:pb-28">
      <div>
        <p className="text-muted flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
          <span>{eyebrow.audience}</span>
          <span className="border-ink/20 text-ink inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[11px] tracking-[.08em] uppercase">
            <span className="border-ink size-1.5 rounded-full border" />
            {eyebrow.status}
          </span>
        </p>
        <Headline
          as="h1"
          value={hero.headline}
          stacked
          animateMarks
          className="mt-6 text-[clamp(2.5rem,10.5vw,4.5rem)] leading-[1.03] font-medium tracking-[-0.04em] lg:text-[clamp(3.25rem,5.4vw,5rem)]"
        />
        <p
          className="rise text-muted mt-6 max-w-[34ch] text-lg leading-relaxed sm:text-xl"
          style={delay(150)}
        >
          {hero.sub}
        </p>
        <div
          className="rise mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5"
          style={delay(280)}
        >
          <Button className="px-8 py-4 text-base">{hero.cta}</Button>
          <span className="text-muted text-sm">{hero.priceNote}</span>
        </div>
      </div>

      <div
        className="rise border-line bg-paper rounded-3xl border p-4 md:p-6"
        style={delay(200)}
      >
        <EnvelopeMock scope={scope} step={3} />
      </div>
    </section>
  )
}
