import type { ReactNode } from 'react'

/** Contenedor común de las secciones: borde superior, ancho máximo y ritmo vertical. */
export function Section({
  id,
  eyebrow,
  children,
}: {
  id?: string
  eyebrow?: string
  children: ReactNode
}) {
  return (
    <section id={id} className="border-line border-t">
      <div className="mx-auto max-w-6xl px-4 py-20 md:px-8 md:py-28">
        {eyebrow && (
          <p className="text-muted mb-6 font-mono text-[11px] tracking-[.08em] uppercase">
            {eyebrow}
          </p>
        )}
        {children}
      </div>
    </section>
  )
}

export const HEADLINE =
  'text-[clamp(2.25rem,8vw,4rem)] leading-[1.03] font-medium tracking-[-0.04em]'
