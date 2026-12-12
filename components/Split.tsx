import type { LandingContent } from '@/content/types'
import { Check } from './scene/artifacts'
import { Section } from './Section'

/** Reparto del trabajo: lo que hace biddo y lo que pone el cliente (explica el sobre C). */
export function Split({ content }: { content: LandingContent['split'] }) {
  return (
    <Section id="reparto">
      <div className="grid gap-10 md:grid-cols-2 md:gap-16">
        {[content.ours, content.yours].map((col, i) => (
          <div key={col.title}>
            <h2 className="text-2xl font-medium tracking-[-0.03em] md:text-3xl">
              {col.title}
            </h2>
            <ul className="border-line mt-6 border-t">
              {col.items.map((item) => (
                <li
                  key={item}
                  className="border-line flex items-center gap-3 border-b py-4 text-lg"
                >
                  <span
                    className={`${i === 0 ? 'text-ok' : 'text-muted'} grid size-5 shrink-0 place-items-center`}
                  >
                    <Check className="size-3.5" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="text-muted mt-8 max-w-[60ch] text-lg leading-snug">{content.note}</p>
    </Section>
  )
}
