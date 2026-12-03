'use client'

import { useEffect, useRef, useState } from 'react'
import type { SceneData } from '@/content/scene'
import { Headline } from '../Headline'
import { ART_H, ART_W, Check, Envelopes, MemoriaDoc, PliegoDoc } from './artifacts'
import { FitArtboard } from './FitArtboard'

type Gsap = typeof import('gsap').gsap

/** Posición (en px de diseño) de `el` dentro de `ancestor`; no la afectan transforms ni escala. */
function offsetTopWithin(el: HTMLElement, ancestor: HTMLElement) {
  let y = 0
  let node: HTMLElement | null = el
  while (node && node !== ancestor) {
    y += node.offsetTop
    node = node.offsetParent as HTMLElement | null
  }
  return y
}

/**
 * Línea de tiempo de la escena (0–100 = recorrido completo del scroll).
 * Solo transform y opacity. Actos: 0–25 pliego · 25–50 redacción · 50–75 revisión · 75–100 sobres.
 */
function buildTimeline(gsap: Gsap, section: HTMLElement) {
  const q = gsap.utils.selector(section)
  const all = (key: string) => q(`[data-g="${key}"]`) as HTMLElement[]
  const one = (key: string) => all(key)[0]
  const prefixed = (prefix: string) => q(`[data-g^="${prefix}"]`) as HTMLElement[]

  const acts = all('act')
  const stepNums = all('step-n')
  const stepChecks = all('step-c')
  const stepLabels = all('step-l')
  const stepUnders = all('step-u')
  const bar = one('bar')
  const pliego = one('pliego')
  const memoria = one('memoria')
  const scan = one('scan')
  const chipReading = one('chip-reading')
  const chipDone = one('chip-done')
  const hls = prefixed('hl-')
  const mks = prefixed('mk-')
  const covers = all('cv')
  const note = one('note')
  const noteCheck = one('note-check')
  const cards = all('env-card')
  const flaps = all('flap')
  const chips = all('env-chip')
  const pending = one('env-pending')
  const field = one('field')
  const ring = one('ring')
  const typed = one('typed')
  const cursor = one('cursor')
  const cursorTag = one('cursor-tag')

  /* Estados iniciales (el natural en CSS es el final; aquí se "rebobina"). */
  gsap.set(acts.slice(1), { opacity: 0, y: 28 })
  /* Indicador de pasos: natural en CSS = todos completados (✓). */
  gsap.set(stepNums, { opacity: 1 })
  gsap.set(stepLabels, { opacity: 0.4 })
  gsap.set(stepLabels[0], { opacity: 1 })
  gsap.set(stepUnders[0], { opacity: 1 })
  gsap.set(stepChecks, { opacity: 0, scale: 0.4 })
  gsap.set(bar, { scaleX: 0, transformOrigin: '0% 50%' })
  gsap.set(pliego, { opacity: 0, x: 80, y: 140, rotation: 8 })
  gsap.set(scan, { opacity: 0, y: 8 })
  gsap.set([...hls, ...mks], { scaleX: 0, transformOrigin: '0% 50%' })
  gsap.set([chipReading, chipDone], { opacity: 0 })
  gsap.set(memoria, { opacity: 0, x: 40, y: 160, rotation: 5 })
  gsap.set(q('[data-g="caret"]'), { opacity: 0 })
  gsap.set(note, { opacity: 0, y: 14 })
  gsap.set(noteCheck, { opacity: 0, scale: 0.5 })
  gsap.set(cards, { opacity: 0, y: 60 })
  gsap.set(flaps, { scaleY: -1, svgOrigin: '17 1' })
  gsap.set(chips, { opacity: 0, scale: 0.8 })
  gsap.set(pending, { opacity: 0 })
  gsap.set(field, { opacity: 0, y: 30 })
  gsap.set(ring, { opacity: 0 })
  gsap.set(cursor, { opacity: 0, x: 130, y: 100 })
  gsap.set(cursorTag, { opacity: 0 })

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.6,
      invalidateOnRefresh: true,
    },
  })

  tl.to(bar, { scaleX: 1, duration: 100 }, 0)

  /* Titulares: el actual sale y el siguiente entra en cada frontera. */
  const swap = (i: number, at: number) => {
    tl.to(acts[i], { opacity: 0, y: -28, duration: 3, ease: 'power2.in' }, at - 3.2)
    tl.to(acts[i + 1], { opacity: 1, y: 0, duration: 3, ease: 'power2.out' }, at)
  }
  /* Pasos: el que arranca se marca activo; el que termina pasa a ✓. */
  stepLabels.forEach((label, i) => {
    if (i > 0) {
      tl.to(label, { opacity: 1, duration: 1.2 }, i * 25)
      tl.to(stepUnders[i], { opacity: 1, duration: 1.2 }, i * 25)
    }
    const end = i === 3 ? 98.5 : (i + 1) * 25
    tl.to(stepUnders[i], { opacity: 0, duration: 1 }, end)
    tl.to(stepNums[i], { opacity: 0, duration: 0.8 }, end)
    tl.to(
      stepChecks[i],
      { opacity: 1, scale: 1, duration: 1.4, ease: 'back.out(2.4)' },
      end,
    )
    tl.to(label, { opacity: 0.7, duration: 1 }, end)
  })
  swap(0, 25)
  swap(1, 50)
  swap(2, 75)

  /* ── Acto 1 · llega el pliego y la IA lo "lee" ── */
  tl.to(
    pliego,
    { opacity: 1, x: 0, y: 0, rotation: 0, duration: 7, ease: 'power3.out' },
    0,
  )
  tl.to(chipReading, { opacity: 1, duration: 1 }, 6)
  const scanFrom = 20
  const scanTo = 440
  const scanAt = 7
  const scanDur = 13
  tl.to(scan, { opacity: 1, duration: 1 }, scanAt - 0.5)
  tl.to(scan, { y: scanTo, duration: scanDur }, scanAt)
  tl.to(scan, { opacity: 0, duration: 1 }, scanAt + scanDur)
  hls.forEach((hl) => {
    const top = offsetTopWithin(hl, pliego)
    const at = scanAt + ((top - scanFrom) / (scanTo - scanFrom)) * scanDur
    tl.to(hl, { scaleX: 1, duration: 1.8, ease: 'power2.out' }, at)
  })
  tl.to(chipReading, { opacity: 0, duration: 1 }, 18.5)
  tl.to(chipDone, { opacity: 1, duration: 1 }, 19)

  /* ── Acto 2 · se escribe la memoria, con texto real ── */
  tl.to(
    pliego,
    {
      x: -72,
      y: -6,
      scale: 0.9,
      rotation: -5,
      opacity: 0.5,
      duration: 6,
      ease: 'power2.inOut',
    },
    24,
  )
  tl.to(
    memoria,
    { opacity: 1, x: 0, y: 0, rotation: 0, duration: 6, ease: 'power3.out' },
    25,
  )
  let t = 31
  covers.forEach((cv) => {
    const d = Number(cv.dataset.d)
    const caret = cv.querySelector('[data-g="caret"]')
    tl.to(caret, { opacity: 1, duration: 0.05 }, t)
    tl.to(cv, { xPercent: 100, duration: d }, t)
    tl.to(caret, { opacity: 0, duration: 0.05 }, t + d - 0.05)
    t += d
  })

  /* ── Acto 3 · revisión humana: rotulador y nota al margen ── */
  tl.to(mks[0], { scaleX: 1, duration: 3, ease: 'power2.inOut' }, 52)
  tl.to(mks[1], { scaleX: 1, duration: 3, ease: 'power2.inOut' }, 56)
  tl.to(note, { opacity: 1, y: 0, duration: 3, ease: 'power3.out' }, 59)
  tl.to(noteCheck, { opacity: 1, scale: 1, duration: 1.6, ease: 'back.out(2.4)' }, 61.5)

  /* ── Acto 4 · los sobres se cierran y tú das el toque final ── */
  tl.to(
    [memoria, pliego],
    { y: -70, scale: 0.88, opacity: 0, duration: 6, ease: 'power2.in' },
    74,
  )
  cards.forEach((card, i) =>
    tl.to(card, { opacity: 1, y: 0, duration: 4, ease: 'power3.out' }, 77 + i * 1.2),
  )
  flaps.forEach((flap, i) =>
    tl.to(flap, { scaleY: 1, duration: 3, ease: 'power2.inOut' }, 82 + i * 2),
  )
  chips.forEach((chip, i) =>
    tl.to(
      chip,
      { opacity: 1, scale: 1, duration: 1.4, ease: 'back.out(2.4)' },
      85 + i * 2,
    ),
  )
  if (pending) tl.to(pending, { opacity: 1, duration: 2 }, 86.5)
  tl.to(field, { opacity: 1, y: 0, duration: 3, ease: 'power3.out' }, 86)
  tl.to(cursor, { opacity: 1, duration: 1 }, 88)
  tl.to(cursor, { x: 0, y: 0, duration: 5, ease: 'power2.inOut' }, 88)
  tl.to(cursorTag, { opacity: 1, duration: 1 }, 90)
  tl.to(cursor, { scale: 0.85, duration: 0.6, ease: 'power1.inOut' }, 93)
  tl.to(cursor, { scale: 1, duration: 0.6, ease: 'power1.inOut' }, 93.6)
  tl.to(ring, { opacity: 1, duration: 1 }, 93.4)
  const typedCaret = typed?.querySelector('[data-g="caret"]')
  tl.to(typedCaret, { opacity: 1, duration: 0.05 }, 94.5)
  tl.to(typed, { xPercent: 100, duration: 4 }, 94.5)
  tl.to(typedCaret, { opacity: 0, duration: 0.05 }, 98.45)

  tl.to({}, { duration: 0 }, 100)
  return tl
}

/**
 * Escena a pantalla completa, fijada con CSS sticky y controlada por el scroll
 * (scrub: avanza y retrocede con el dedo). GSAP se carga solo cuando la escena
 * está cerca del viewport. Con prefers-reduced-motion se muestra la versión estática.
 */
export function ScrubScene({ data }: { data: SceneData }) {
  const sectionRef = useRef<HTMLElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const section = sectionRef.current
    if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let cancelled = false
    let revert: (() => void) | undefined

    const start = async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ])
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger)
      ScrollTrigger.config({ ignoreMobileResize: true })
      const ctx = gsap.context(() => {
        buildTimeline(gsap, section)
      }, section)
      revert = () => ctx.revert()
      setReady(true)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect()
          void start()
        }
      },
      { rootMargin: '150% 0px' },
    )
    observer.observe(section)

    return () => {
      cancelled = true
      observer.disconnect()
      revert?.()
    }
  }, [])

  return (
    <section
      id="como-funciona"
      ref={sectionRef}
      className="scene-scrub border-line relative h-[480svh] border-t motion-reduce:hidden"
    >
      <div
        className={`sticky top-0 h-svh overflow-hidden bg-white transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`}
      >
        <div className="mx-auto flex h-full w-full max-w-6xl flex-col px-4 pt-5 pb-4 md:px-8 lg:pt-8 lg:pb-8">
          <div>
            <p className="text-muted font-mono text-[11px] tracking-[.08em] uppercase">
              {data.eyebrow}
            </p>
            <ol
              aria-label={data.eyebrow}
              className="mt-3 flex items-center justify-between gap-2 font-mono text-[10.5px] tracking-[.04em] uppercase sm:justify-start sm:gap-10 sm:text-[11px]"
            >
              {data.acts.map((act, i) => (
                <li key={act.step} className="text-ink flex items-center gap-1.5">
                  <span className="relative grid size-4 shrink-0 place-items-center rounded-full border border-current">
                    <span data-g="step-n" className="text-[9px] leading-none opacity-0">
                      {i + 1}
                    </span>
                    <span
                      data-g="step-c"
                      className="absolute inset-0 grid place-items-center"
                    >
                      <Check className="size-2.5" />
                    </span>
                  </span>
                  <span data-g="step-l" className="relative">
                    {act.step}
                    <i
                      data-g="step-u"
                      className="bg-ink absolute -bottom-1 left-0 h-px w-full opacity-0"
                    />
                  </span>
                </li>
              ))}
            </ol>
            <span className="bg-line relative mt-3 block h-px">
              <i data-g="bar" className="bg-ink absolute inset-0" />
            </span>
          </div>

          <div className="mt-3 grid min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)] gap-2 lg:mt-0 lg:grid-cols-[5fr_7fr] lg:grid-rows-1 lg:items-center lg:gap-10">
            <div className="relative h-[5.75rem] lg:h-[19rem]">
              {data.acts.map((act, i) => (
                <div
                  key={act.step}
                  data-g="act"
                  className="absolute inset-0 flex flex-col justify-start will-change-transform lg:justify-center"
                  style={i > 0 ? { opacity: 0 } : undefined}
                >
                  <Headline
                    value={act.headline}
                    stacked
                    className="text-[clamp(1.75rem,7.6vw,2.4rem)] leading-[1.05] font-medium tracking-[-0.035em] lg:text-[clamp(2.75rem,4.4vw,4.5rem)]"
                  />
                </div>
              ))}
            </div>

            <div className="relative min-h-0 lg:h-[min(100%,700px)]">
              <FitArtboard
                width={ART_W}
                height={ART_H}
                fitHeight
                maxScale={1.4}
                className="absolute inset-x-0 top-0 bottom-5"
              >
                <PliegoDoc data={data.pliego} animated />
                <MemoriaDoc data={data.memoria} animated />
                <Envelopes data={data.envelopes} animated />
              </FitArtboard>
              <p className="text-muted absolute bottom-0 left-0 font-mono text-[11px]">
                {data.caption}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
