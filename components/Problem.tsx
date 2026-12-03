import type { LandingContent } from '@/content/types'
import { Headline } from './Headline'
import { HEADLINE, Section } from './Section'

/** Problema: el coste de preparar una oferta, en cuatro frases cortas. */
export function Problem({ content }: { content: LandingContent['problem'] }) {
  return (
    <Section id="problema">
      <Headline value={content.headline} stacked className={HEADLINE} />
      <ul className="mt-12 grid gap-4 sm:grid-cols-2 md:mt-16">
        {content.items.map((item, i) => (
          <li
            key={item}
            className="border-line flex items-baseline gap-4 rounded-2xl border px-5 py-6 md:px-7 md:py-8"
          >
            <span className="text-muted font-mono text-xs">{`0${i + 1}`}</span>
            <span className="text-xl font-medium tracking-[-0.02em] md:text-2xl">
              {item}
            </span>
          </li>
        ))}
      </ul>
    </Section>
  )
}
