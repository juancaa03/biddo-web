import { getScene } from '@/content/scene'
import type { Scope } from '@/content/types'
import { ScenePlayer } from './ScenePlayer'
import { SceneSummary } from './SceneSummary'
import { StaticActs } from './StaticActs'

/** Pieza central: escena de 4 actos que se reproduce sola + su versión estática. CSS decide cuál se ve. */
export function Scene({ scope }: { scope: Scope }) {
  const data = getScene(scope)
  return (
    <>
      <ScenePlayer data={data} />
      <SceneSummary data={data} />
      <StaticActs data={data} />
      <noscript>
        <style>
          {
            '.scene-player,.scene-summary{display:none!important}.scene-static{display:block!important}'
          }
        </style>
      </noscript>
    </>
  )
}
