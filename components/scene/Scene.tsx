import { getScene } from '@/content/scene'
import type { Scope } from '@/content/types'
import { ScrubScene } from './ScrubScene'
import { StaticActs } from './StaticActs'

/** Pieza central: escena scrubbed de 4 actos + su versión estática. CSS decide cuál se ve. */
export function Scene({ scope }: { scope: Scope }) {
  const data = getScene(scope)
  return (
    <>
      <ScrubScene data={data} />
      <StaticActs data={data} />
      <noscript>
        <style>
          {'.scene-scrub{display:none!important}.scene-static{display:block!important}'}
        </style>
      </noscript>
    </>
  )
}
