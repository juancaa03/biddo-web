'use client'

import { useEffect, useRef, useState } from 'react'
import type { LandingContent } from '@/content/types'
import { EnvelopeMock, type MockStep } from './EnvelopeMock'

/**
 * "Cómo funciona": el mockup de sobres queda fijo (sticky) y cambia de estado
 * según el paso que cruza el centro de la pantalla. Solo IntersectionObserver:
 * sin listeners de scroll.
 */
export function HowItWorks({
  how,
  scope,
}: {
  how: LandingContent['how']
  scope: LandingContent['scope']
}) {
  const [step, setStep] = useState<MockStep>(1)
  const stepRefs = useRef<(HTMLLIElement | null)[]>([])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting)
            setStep(Number((entry.target as HTMLElement).dataset.step) as MockStep)
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    stepRefs.current.forEach((el) => el && observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <section id="como-funciona" className="bg-paper">
      <div className="mx-auto max-w-6xl px-4 py-20 md:px-8 md:py-28">
        <h2 className="text-4xl font-medium tracking-[-0.03em] md:text-6xl">
          {how.title}
        </h2>

        <div className="mt-8 grid gap-4 md:mt-16 md:grid-cols-2 md:gap-16">
          <div className="border-line bg-paper sticky top-0 z-10 -mx-4 self-start border-b px-4 py-3 md:top-28 md:order-2 md:mx-0 md:border-0 md:bg-transparent md:p-0">
            <EnvelopeMock scope={scope} step={step} docClassName="hidden md:block" />
          </div>

          <ol className="md:order-1">
            {how.steps.map((s, i) => (
              <li
                key={s.title}
                ref={(el) => {
                  stepRefs.current[i] = el
                }}
                data-step={i + 1}
                data-active={step === i + 1}
                className="flex min-h-[42vh] flex-col justify-center py-6 opacity-35 transition-opacity duration-500 data-[active=true]:opacity-100 motion-reduce:transition-none md:min-h-[60vh]"
              >
                <span className="text-muted font-mono text-xs tracking-[.08em]">{`0${i + 1}`}</span>
                <h3 className="mt-3 text-3xl font-medium tracking-tight text-balance md:text-4xl">
                  {s.title}
                </h3>
                <p className="text-muted mt-3 text-lg">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
