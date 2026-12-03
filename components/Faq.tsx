import type { LandingContent } from '@/content/types'
import { Section } from './Section'

/** Preguntas frecuentes: <details> nativo (accesible y sin JS). */
export function Faq({ content }: { content: LandingContent['faq'] }) {
  return (
    <Section id="faq">
      <h2 className="text-[clamp(2.25rem,8vw,4rem)] leading-[1.03] font-medium tracking-[-0.04em]">
        {content.title}
      </h2>
      <div className="border-line mt-12 max-w-3xl border-t md:mt-16">
        {content.items.map((item) => (
          <details key={item.question} className="group border-line border-b">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-xl font-medium tracking-[-0.02em] [&::-webkit-details-marker]:hidden">
              {item.question}
              <svg
                viewBox="0 0 16 16"
                className="text-muted size-4 shrink-0 transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                aria-hidden
              >
                <path d="M8 2.5v11M2.5 8h11" />
              </svg>
            </summary>
            <p className="text-muted max-w-[60ch] pb-6 text-lg leading-relaxed">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </Section>
  )
}
