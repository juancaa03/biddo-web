import type { Metadata } from 'next'
import { LegalStub } from '@/components/LegalStub'

export const metadata: Metadata = {
  title: 'Privacidad · biddo',
  robots: { index: false, follow: true },
}

export default function Page() {
  return <LegalStub title="Política de privacidad" />
}
