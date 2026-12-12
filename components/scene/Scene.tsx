import { getScene } from '@/content/scene'
import { ScenePlayer } from './ScenePlayer'
import { StaticActs } from './StaticActs'

/** Pieza central: escena de 4 actos que se reproduce sola + su versión estática. CSS decide cuál se ve. */
export function Scene() {
  const data = getScene()
  return (
    <>
      <ScenePlayer data={data} />
      <StaticActs data={data} />
      <noscript>
        <style>
          {'.scene-player{display:none!important}.scene-static{display:block!important}'}
        </style>
      </noscript>
    </>
  )
}
