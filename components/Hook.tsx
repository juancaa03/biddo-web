import type { LandingContent } from '@/content/types'
import { RichText } from './RichText'

/** Franja bajo el hero con el dato gancho. */
export function Hook({ hook }: { hook: LandingContent['hook'] }) {
  return (
    <section className="border-line border-y">
      <div className="mx-auto max-w-4xl px-4 py-10 text-center md:px-8 md:py-14">
        <p className="text-muted [&_strong]:text-ink text-2xl leading-snug font-medium tracking-tight text-balance md:text-3xl">
          <RichText text={hook.text} />
        </p>
        <p className="text-muted mt-4 font-mono text-[11px] tracking-wide">
          {hook.source}
        </p>
      </div>
    </section>
  )
}
