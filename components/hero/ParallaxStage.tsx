'use client'

import { useEffect, useRef, type ReactNode } from 'react'

/** Quita la animación de entrada ya terminada: deja solo la transformación estática (nítida). */
function settleAnimations(root: HTMLElement) {
  for (const anim of root.getAnimations({ subtree: true })) {
    const target = anim.effect && 'target' in anim.effect ? anim.effect.target : null
    if (!(target instanceof HTMLElement)) continue
    const done = () => target.classList.add('anim-done')
    if (anim.playState === 'finished') done()
    else anim.finished.then(done, () => {})
  }
}

/**
 * Parallax sutil con el ratón (solo puntero fino y sin reduced-motion).
 * Escribe --px/--py (-1…1) en el contenedor; las capas `.par` se desplazan según su --depth.
 */
export function ParallaxStage({
  className = '',
  children,
}: {
  className?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    settleAnimations(el)
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        el.dataset.par = ''
        el.style.setProperty('--px', String((e.clientX / window.innerWidth - 0.5) * 2))
        el.style.setProperty('--py', String((e.clientY / window.innerHeight - 0.5) * 2))
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
