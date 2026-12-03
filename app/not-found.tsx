import type { Metadata } from 'next'
import { ButtonLink } from '@/components/Button'

export const metadata: Metadata = {
  title: 'Página no encontrada · biddo',
  robots: { index: false, follow: false },
}

/** 404: mismo estilo que la web, en español y con salida clara a inicio. */
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-6xl flex-col px-4 py-6 md:px-8">
      <span className="text-xl font-semibold tracking-[-0.04em]">biddo</span>
      <div className="flex flex-1 flex-col justify-center py-16">
        <p className="text-muted font-mono text-[11px] tracking-[.08em] uppercase">
          Error 404
        </p>
        <h1 className="text-ink mt-6 text-[clamp(2.5rem,10vw,5rem)] leading-[1.03] font-medium tracking-[-0.04em] text-balance">
          Esta página no existe.
          <span className="text-muted block">Vuelve al inicio.</span>
        </h1>
        <div className="mt-10">
          <ButtonLink href="/" className="px-8 py-4 text-base">
            Volver al inicio
          </ButtonLink>
        </div>
      </div>
    </main>
  )
}
