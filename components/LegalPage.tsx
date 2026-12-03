import type { ReactNode } from 'react'
import Link from 'next/link'

/** Maquetación común de las páginas legales (texto largo, ancho de lectura). */
export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string
  updated: string
  children: ReactNode
}) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16 md:px-8 md:py-24">
      <Link href="/" className="text-muted hover:text-ink text-sm">
        ← biddo
      </Link>
      <h1 className="mt-8 text-4xl font-medium tracking-[-0.03em] md:text-5xl">
        {title}
      </h1>
      <p className="text-muted mt-3 font-mono text-[11px] tracking-[.08em] uppercase">
        Última actualización: {updated}
      </p>
      <div className="mt-10 space-y-5 text-base leading-relaxed [&_a]:underline [&_a]:underline-offset-2 [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-medium [&_h2]:tracking-[-0.02em] [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
        {children}
      </div>
    </main>
  )
}
