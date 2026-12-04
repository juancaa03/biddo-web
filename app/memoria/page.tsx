import type { Metadata } from 'next'
import { Landing } from '@/components/Landing'
import { getLanding } from '@/content'

const { meta } = getLanding('memoria')

// Ruta de campañas: no indexable (ver CLAUDE.md).
export const metadata: Metadata = {
  title: meta.title,
  description: meta.description,
  robots: { index: false, follow: true },
}

export default function Page({ searchParams }: PageProps<'/memoria'>) {
  return <Landing variant="memoria" searchParams={searchParams} />
}
