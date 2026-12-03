'use client'

import type { SceneData } from '@/content/scene'
import { Headline } from '../Headline'
import { actArtifacts } from './acts'
import { ART_H, ART_W } from './artifacts'
import { FitArtboard } from './FitArtboard'
import { PLAY_ACT_EVENT } from './ScenePlayer'

/** Lleva a la escena y pide reproducir solo el acto `i`. */
function watchAct(i: number) {
  document.getElementById('como-funciona')?.scrollIntoView({ block: 'center' })
  window.dispatchEvent(new CustomEvent(PLAY_ACT_EVENT, { detail: i }))
}

/**
 * Resumen al terminar la escena: los 4 pasos a la vez (mini-ilustración + titular).
 * Cada paso permite volver a ver su acto. Con reduced-motion no se muestra: la versión
 * estática ya los enseña uno a uno.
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
            <li key={act.step}>
              <button
                type="button"
                onClick={() => watchAct(i)}
                aria-label={`${data.controls.watch}: ${act.step}`}
                className="group flex w-full cursor-pointer items-start gap-5 text-left sm:flex-col sm:gap-5"
              >
                <div
                  aria-hidden="true"
                  className="border-line bg-paper group-hover:border-ink/40 group-hover:shadow-soft pointer-events-none relative w-[38%] shrink-0 overflow-hidden rounded-2xl border transition sm:w-full"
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
                  <p className="text-ink mb-2 flex items-center gap-2 font-mono text-[11px] tracking-[.08em] uppercase">
                    {`0${i + 1} · ${act.step}`}
                    <span className="text-muted flex items-center gap-1 opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100 max-md:opacity-100">
                      <svg
                        viewBox="0 0 16 16"
                        className="size-3"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                        aria-hidden
                      >
                        <path d="M5 3.5l7 4.5-7 4.5z" />
                      </svg>
                      <span className="max-md:sr-only">{data.controls.watch}</span>
                    </span>
                  </p>
                  <Headline
                    value={act.headline}
                    stacked
                    className="text-[1.25rem] leading-[1.15] font-medium tracking-[-0.025em] lg:text-[1.35rem]"
                  />
                </div>
              </button>
            </li>
          ))}
        </ol>
        <p className="text-muted mt-8 font-mono text-[11px]">{data.caption}</p>
      </div>
    </section>
  )
}
