'use client'

import { useEffect, useState } from 'react'
import { Button } from './Button'

/** Barra fija inferior, solo móvil. Aparece cuando el hero ya ha quedado atrás. */
export function StickyCta({ cta, priceNote }: { cta: string; priceNote: string }) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const hero = document.getElementById('hero')
    if (!hero) return
    const observer = new IntersectionObserver(
      ([entry]) => setShow(!entry.isIntersecting && entry.boundingClientRect.bottom < 0),
      { threshold: 0 },
    )
    observer.observe(hero)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      inert={!show}
      className={`border-line fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-4 border-t bg-white/90 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur transition duration-300 motion-reduce:transition-none md:hidden ${show ? 'translate-y-0' : 'translate-y-full'}`}
    >
      <span className="text-muted text-xs leading-tight">{priceNote}</span>
      <Button className="px-6 py-3 text-[15px]">{cta}</Button>
    </div>
  )
}
