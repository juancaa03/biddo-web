import type { LandingContent } from '@/content/types'
import { Headline } from './Headline'
import { HEADLINE, Section } from './Section'

/** Problema: cuatro dolores, cada uno con titular corto y una línea. */
export function Problem({ content }: { content: LandingContent['problem'] }) {
  return (
    <Section id="problema">
      <Headline value={content.headline} stacked className={HEADLINE} />
      <ul className="mt-12 grid gap-4 sm:grid-cols-2 md:mt-16">
        {content.items.map((item, i) => (
          <li
            key={item.title}
            className="border-line flex items-baseline gap-4 rounded-2xl border px-5 py-6 md:px-7 md:py-8"
          >
            <span className="text-muted font-mono text-xs">{`0${i + 1}`}</span>
            <div>
              <h3 className="text-xl font-medium tracking-[-0.02em] md:text-2xl">
                {item.title}
              </h3>
              <p className="text-muted mt-2 leading-snug">{item.text}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="text-muted mt-6 font-mono text-[11px] tracking-wide">
        {content.source}
      </p>
    </Section>
  )
}
