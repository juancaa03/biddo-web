import type { SceneData } from '@/content/scene'
import { Headline } from '../Headline'
import { actArtifacts } from './acts'
import { ART_H, ART_W } from './artifacts'
import { FitArtboard } from './FitArtboard'

/**
 * Resumen al terminar la escena: los 4 pasos a la vez (mini-ilustración + titular).
 * Con reduced-motion no se muestra: la versión estática ya los enseña uno a uno.
 */
export function SceneSummary({ data }: { data: SceneData }) {
  const artifacts = actArtifacts(data)

  return (
    <section
      id="resumen"
      className="scene-summary border-line border-t motion-reduce:hidden"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 md:px-8 md:py-24">
        <p className="text-muted font-mono text-[11px] tracking-[.08em] uppercase">
          {data.summaryEyebrow}
        </p>
        <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {data.acts.map((act, i) => (
            <li key={act.step} className="flex items-start gap-5 sm:flex-col sm:gap-5">
              <div
                aria-hidden="true"
                className="border-line bg-paper pointer-events-none relative w-[38%] shrink-0 overflow-hidden rounded-2xl border sm:w-full"
              >
                <FitArtboard
                  width={ART_W}
                  height={ART_H}
                  maxScale={1}
                  className="relative w-full"
                >
                  {artifacts[i]}
                </FitArtboard>
              </div>
              <div className="min-w-0">
                <p className="text-ink mb-2 font-mono text-[11px] tracking-[.08em] uppercase">
                  {`0${i + 1} · ${act.step}`}
                </p>
                <Headline
                  value={act.headline}
                  stacked
                  className="text-[1.25rem] leading-[1.15] font-medium tracking-[-0.025em] lg:text-[1.35rem]"
                />
              </div>
            </li>
          ))}
        </ol>
        <p className="text-muted mt-8 font-mono text-[11px]">{data.caption}</p>
      </div>
    </section>
  )
}
