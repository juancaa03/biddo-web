import { getScene, plain } from '@/content/scene'
import type { Scope } from '@/content/types'

/**
 * Mockup estático del hero: el documento YA tiene texto real (la memoria se está
 * escribiendo, con cursor) y los sobres están en su estado inicial ("Preparando…").
 */
export function HeroMock({ scope }: { scope: Scope }) {
  const data = getScene(scope)
  const [first, second] = data.memoria.sections

  return (
    <figure
      aria-hidden="true"
      className="border-line bg-paper rounded-3xl border p-4 md:p-6"
    >
      <article className="border-line shadow-soft rounded-2xl border bg-white p-5">
        <p className="text-muted font-mono text-[10px] tracking-[.08em] uppercase">
          {data.memoria.header}
        </p>
        <h3 className="mt-3 text-base leading-tight font-semibold tracking-tight">
          {data.memoria.title}
        </h3>
        <p className="mt-4 text-[13px] font-semibold">{first.heading}</p>
        <p className="text-ink/85 mt-1 text-[13px] leading-[1.6]">
          {plain(first.lines.join(' '))}
        </p>
        <p className="mt-4 text-[13px] font-semibold">{second.heading}</p>
        <p className="text-ink/85 mt-1 text-[13px] leading-[1.6]">
          {plain(second.lines.slice(0, 2).join(' '))}
          <span className="bg-ink ml-0.5 inline-block h-[1.1em] w-[1.5px] translate-y-[3px] motion-safe:animate-[blink_1.1s_steps(1)_infinite]" />
        </p>
      </article>

      <ul className="mt-3 space-y-2.5">
        {data.envelopes.cards.map((card) => (
          <li
            key={card.id}
            className="border-line shadow-soft flex items-center gap-3 rounded-xl border bg-white p-2.5 md:p-3.5"
          >
            <span className="border-line text-muted grid size-9 shrink-0 place-items-center rounded-lg border font-mono text-xs">
              {card.id}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-muted font-mono text-[10.5px] leading-snug tracking-[.08em] uppercase">
                {card.label}
              </p>
              <p className="text-muted mt-1 flex items-center gap-1.5 font-mono text-xs">
                <span className="bg-muted size-1.5 rounded-full motion-safe:animate-pulse" />
                {data.heroStatus}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <figcaption className="text-muted mt-3 font-mono text-[11px] tracking-wide">
        {data.caption}
      </figcaption>
    </figure>
  )
}
