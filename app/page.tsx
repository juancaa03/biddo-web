import type { Metadata } from 'next'
import { Landing } from '@/components/Landing'
import { JsonLd } from '@/components/JsonLd'
import { getLanding } from '@/content'

const { meta } = getLanding('organico')

// `/` es la única ruta indexable y canónica (versión B).
export const metadata: Metadata = {
  title: meta.title,
  description: meta.description,
  alternates: { canonical: '/' },
}

export default function Page({ searchParams }: PageProps<'/'>) {
  return (
    <>
      <JsonLd />
      <Landing variant="organico" searchParams={searchParams} />
    </>
  )
}
