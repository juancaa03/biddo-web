import type { LandingContent } from '@/content/types'
import { Headline } from './Headline'
import { Check } from './scene/artifacts'
import { HEADLINE, Section } from './Section'

/** Propuesta: tres cosas que recibes, con el reparto de trabajo en el titular. */
export function Proposal({ content }: { content: LandingContent['proposal'] }) {
  return (
    <Section id="propuesta">
      <Headline value={content.headline} stacked className={HEADLINE} />
      <ul className="border-line mt-12 grid border-t md:mt-16 md:grid-cols-3 md:gap-8 md:border-t-0">
        {content.items.map((item) => (
          <li
            key={item.title}
            className="border-line border-b py-7 md:border-t md:border-b-0 md:pt-7 md:pb-0"
          >
            <span className="text-ok mb-4 grid size-6 place-items-center rounded-full border border-current">
              <Check className="size-3" />
            </span>
            <h3 className="text-xl font-medium tracking-[-0.02em] md:text-2xl">
              {item.title}
            </h3>
            <p className="text-muted mt-2 text-lg leading-snug">{item.text}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
