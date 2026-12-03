import type { Metadata } from 'next'
import { LegalStub } from '@/components/LegalStub'

export const metadata: Metadata = {
  title: 'Aviso legal · biddo',
  robots: { index: false, follow: true },
}

export default function Page() {
  return <LegalStub title="Aviso legal" />
}
