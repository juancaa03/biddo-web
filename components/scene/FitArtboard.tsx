'use client'

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Lienzo de tamaño fijo (diseño en px) que se escala para caber en su contenedor.
 * Los documentos de la escena llevan saltos de línea fijos; escalar el lienzo
 * entero mantiene el texto legible y la composición idéntica en móvil y escritorio.
 */
export function FitArtboard({
  width,
  height,
  fitHeight = false,
  maxScale = 1,
  className = '',
  children,
}: {
  width: number
  height: number
  /** Si es true, el contenedor tiene alto definido y el lienzo se centra y encaja en ambos ejes. */
  fitHeight?: boolean
  maxScale?: number
  className?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      const { width: w, height: h } = el.getBoundingClientRect()
      const next = Math.min(maxScale, w / width, fitHeight ? h / height : Infinity)
      if (next > 0) setScale(next)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [width, height, fitHeight, maxScale])

  return (
    <div
      ref={ref}
      className={className}
      style={fitHeight ? undefined : { height: height * scale }}
    >
      <div
        className="absolute left-1/2"
        style={{
          width,
          height,
          top: fitHeight ? '50%' : 0,
          translate: fitHeight ? '-50% -50%' : '-50% 0',
          scale,
          transformOrigin: fitHeight ? 'center' : 'top center',
        }}
      >
        {children}
      </div>
    </div>
  )
}
