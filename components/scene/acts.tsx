import type { ReactNode } from 'react'
import type { SceneData } from '@/content/scene'
import { Envelopes, MemoriaDoc, PliegoDoc } from './artifacts'

/** La pieza de cada acto en su estado final y sin animación (versión estática y resumen). */
export function actArtifacts(data: SceneData): ReactNode[] {
  return [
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
}
