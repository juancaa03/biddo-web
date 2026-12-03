import Link from 'next/link'
import { site } from '@/content/site'

/** Página legal provisional: se sustituye por el texto definitivo cuando haya datos del titular. */
export function LegalStub({ title }: { title: string }) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-24 md:px-8">
      <Link href="/" className="text-muted hover:text-ink text-sm">
        ← biddo
      </Link>
      <h1 className="mt-8 text-4xl font-medium tracking-[-0.03em]">{title}</h1>
      <p className="text-muted mt-6 leading-relaxed">
        Texto en preparación. Titular y datos legales: [PENDIENTE]. Mientras tanto, puedes
        escribirnos a{' '}
        <a className="text-ink underline" href={`mailto:${site.contactEmail}`}>
          {site.contactEmail}
        </a>
        .
      </p>
    </main>
  )
}
