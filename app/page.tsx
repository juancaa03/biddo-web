import type { Metadata } from 'next'
import { Landing } from '@/components/Landing'
import { getLanding } from '@/content'

const { meta } = getLanding('organico')

// `/` es la única ruta indexable y canónica (versión B).
export const metadata: Metadata = {
  title: meta.title,
  description: meta.description,
  alternates: { canonical: '/' },
}

export default function Page() {
  return <Landing variant="organico" />
}
