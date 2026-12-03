import type { SceneData } from '@/content/scene'
import { Headline } from '../Headline'
import { ART_H, ART_W, Envelopes, MemoriaDoc, PliegoDoc } from './artifacts'
import { FitArtboard } from './FitArtboard'

/**
 * Versión estática de la escena (prefers-reduced-motion y sin JS): los 4 actos
 * en vertical, cada uno con su pieza en estado final. Sin animación.
 */
export function StaticActs({ data }: { data: SceneData }) {
  const artifacts = [
    <PliegoDoc key="pliego" data={data.pliego} animated={false} />,
    <MemoriaDoc
      key="redaccion"
      data={data.memoria}
      animated={false}
      marks={false}
      note={false}
    />,
    <MemoriaDoc key="revision" data={data.memoria} animated={false} />,
    <Envelopes key="sobres" data={data.envelopes} animated={false} />,
  ]

  return (
    <section
      id="como-funciona-estatico"
      className="scene-static border-line border-t motion-safe:hidden"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 md:px-8 md:py-24">
        <p className="text-muted font-mono text-[11px] tracking-[.08em] uppercase">
          {data.eyebrow}
        </p>
        <div className="mt-10 space-y-20 md:space-y-28">
          {data.acts.map((act, i) => (
            <article
              key={act.kicker}
              className="grid items-center gap-8 lg:grid-cols-[5fr_7fr] lg:gap-10"
            >
              <div>
                <p className="text-ink mb-3 font-mono text-[11px] tracking-[.08em] uppercase">
                  {act.kicker}
                </p>
                <Headline
                  value={act.headline}
                  stacked
                  className="text-[clamp(2rem,8vw,2.75rem)] leading-[1.05] font-medium tracking-[-0.035em] lg:text-[clamp(2.5rem,3.8vw,3.75rem)]"
                />
              </div>
              <div>
                <FitArtboard
                  width={ART_W}
                  height={ART_H}
                  maxScale={1.2}
                  className="relative w-full"
                >
                  {artifacts[i]}
                </FitArtboard>
                {i === data.acts.length - 1 && (
                  <p className="text-muted mt-2 font-mono text-[11px]">{data.caption}</p>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
