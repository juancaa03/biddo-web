import { getScene } from '@/content/scene'
import type { Scope } from '@/content/types'
import { ScrubScene } from './ScrubScene'
import { SceneSummary } from './SceneSummary'
import { StaticActs } from './StaticActs'

/** Pieza central: escena scrubbed de 4 actos + su versión estática. CSS decide cuál se ve. */
export function Scene({ scope }: { scope: Scope }) {
  const data = getScene(scope)
  return (
    <>
      <ScrubScene data={data} />
      <SceneSummary data={data} />
      <StaticActs data={data} />
      <noscript>
        <style>
          {
            '.scene-scrub,.scene-summary{display:none!important}.scene-static{display:block!important}'
          }
        </style>
      </noscript>
    </>
  )
}
