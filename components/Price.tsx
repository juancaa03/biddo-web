import type { LandingContent } from '@/content/types'
import { CtaButton } from './lead/CtaButton'
import { Check } from './scene/artifacts'
import { Section } from './Section'

/** Precio público: 350 € + IVA por licitación y un 1 % solo si ganan (con tope). */
export function Price({ content }: { content: LandingContent['price'] }) {
  return (
    <Section id="precio">
      <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-16">
        <div>
          <p className="text-[clamp(3rem,13vw,5.75rem)] leading-none font-medium tracking-[-0.05em] whitespace-nowrap">
            {content.amount}
          </p>
          <p className="text-muted mt-3 font-mono text-xs tracking-[.08em] uppercase">
            {content.unit}
          </p>
          <ul className="mt-10 space-y-3">
            {content.includes.map((item) => (
              <li key={item} className="flex items-center gap-3 text-xl">
                <span className="text-ok">
                  <Check className="size-4" />
                </span>
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-10">
            <CtaButton variant="marker" className="px-8 py-4 text-base">
              {content.cta}
            </CtaButton>
          </div>
        </div>

        <aside className="border-line rounded-2xl border p-6 md:p-8">
          <p className="text-2xl leading-snug font-medium tracking-[-0.03em]">
            {content.success.text}
          </p>
          <p className="text-muted mt-4 text-base leading-snug">{content.success.note}</p>
        </aside>
      </div>
    </Section>
  )
}
