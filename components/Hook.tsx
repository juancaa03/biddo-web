import type { LandingContent } from '@/content/types'
import { RichText } from './RichText'

/** Franja bajo el hero: el dato, enorme, y la frase debajo. */
export function Hook({ hook }: { hook: LandingContent['hook'] }) {
  return (
    <section className="border-line border-y">
      <div className="mx-auto max-w-5xl px-4 py-16 text-center md:px-8 md:py-28">
        <p className="text-ink text-[clamp(3.25rem,14.5vw,9.5rem)] leading-[0.95] font-semibold tracking-[-0.055em]">
          {hook.figure}
        </p>
        <p className="text-ink mx-auto mt-6 max-w-[26ch] text-xl leading-snug text-balance md:mt-8 md:text-3xl">
          <RichText text={hook.text} />
        </p>
        <p className="text-muted mt-6 font-mono text-[11px] tracking-wide">
          {hook.source}
        </p>
      </div>
    </section>
  )
}
