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

/** Duración de cada acto en la línea de tiempo (0–100 = los 4 actos) y velocidad de reproducción. */
const ACT = 25
const TOTAL = ACT * 4
const SECONDS = 16 // ≈ 4 s por acto
/** Tramo final de cada acto (salvo el último) que se dedica a la transición al siguiente. */
const HOLD = 1.6
/** Instante en que termina el acto `i` (donde se detiene al verlo suelto). */
const actEnd = (i: number) => (i === 3 ? TOTAL : (i + 1) * ACT - HOLD - 0.1)

/**
 * Línea de tiempo de la escena (unidades 0–100). Solo transform y opacity.
 * Actos: 0–25 pliego · 25–50 redacción · 50–75 revisión · 75–100 sobres.
 * Se reproduce sola (reloj, no scroll) y se puede saltar a cualquier acto.
 */
function buildTimeline(gsap: Gsap, section: HTMLElement) {
  const q = gsap.utils.selector(section)
  const all = (key: string) => q(`[data-g="${key}"]`) as HTMLElement[]
  const one = (key: string) => all(key)[0]
  const prefixed = (prefix: string) => q(`[data-g^="${prefix}"]`) as HTMLElement[]

  const acts = all('act')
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

  const tl = gsap.timeline({ defaults: { ease: 'none' }, paused: true })
  tl.timeScale(TOTAL / SECONDS)

  /* Titulares: el actual sale y el siguiente entra en cada frontera. */
  const swap = (i: number, at: number) => {
    tl.to(acts[i], { opacity: 0, y: -28, duration: HOLD, ease: 'power2.in' }, at - HOLD)
    tl.to(acts[i + 1], { opacity: 1, y: 0, duration: 3, ease: 'power2.out' }, at)
  }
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

  tl.to({}, { duration: 0 }, TOTAL)
  return tl
}

/** Evento con el que el resumen pide ver un acto concreto (detail = índice 0–3). */
export const PLAY_ACT_EVENT = 'biddo:play-act'

type Player = {
  tl: ReturnType<typeof buildTimeline>
  /** Salta al acto `i`, lo reproduce y se detiene al acabarlo. */
  playAct: (i: number) => void
  toggle: () => void
}

/**
 * Escena "Cómo funciona" como un vídeo corto: se reproduce sola (~4 s por acto) cuando
 * el 50 % de la sección está a la vista, con pasos clicables tipo "stories". Un clic en un
 * paso salta a ese acto, lo reproduce y pausa el avance automático. Sin pinned ni scrub.
 * GSAP se carga solo cuando la escena se acerca al viewport. Con prefers-reduced-motion se
 * muestra la versión estática.
 */
export function ScenePlayer({ data }: { data: SceneData }) {
  const sectionRef = useRef<HTMLElement>(null)
  const playerRef = useRef<Player | null>(null)
  const pendingAct = useRef<number | null>(null)
  const [ready, setReady] = useState(false)
  const [active, setActive] = useState(0)
  const [finished, setFinished] = useState(false)
  const [playing, setPlaying] = useState(true)

  useEffect(() => {
    const section = sectionRef.current
    if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let cancelled = false
    let cleanup: (() => void) | undefined

    const start = async () => {
      const { gsap } = await import('gsap')
      if (cancelled) return

      const fills = Array.from(section.querySelectorAll<HTMLElement>('[data-g="fill"]'))
      let visible = false
      let userPaused = false
      let stopAt: number | null = null
      let lastActive = -1
      let lastFinished = false

      const ctx = gsap.context(() => {
        const tl = buildTimeline(gsap, section)

        const render = () => {
          const t = tl.time()
          fills.forEach((fill, i) => {
            const f = Math.min(1, Math.max(0, (t - i * ACT) / (actEnd(i) - i * ACT)))
            fill.style.transform = `scaleX(${f})`
          })
          const done = t >= TOTAL - 0.05
          const act = Math.min(3, Math.floor(t / ACT))
          if (act !== lastActive) {
            lastActive = act
            setActive(act)
          }
          if (done !== lastFinished) {
            lastFinished = done
            setFinished(done)
          }
          if (stopAt !== null && t >= stopAt) {
            const at = stopAt
            stopAt = null
            tl.pause().time(at)
            setPlaying(false)
          }
        }
        tl.eventCallback('onUpdate', render)
        tl.eventCallback('onComplete', () => setPlaying(false))
        render()

        const sync = () => {
          if (visible && !userPaused && tl.time() < TOTAL) tl.play()
          else if (!visible) tl.pause()
        }

        const playAct = (i: number) => {
          userPaused = true
          stopAt = i === 3 ? null : actEnd(i)
          tl.pause().time(i * ACT)
          render()
          tl.play()
          setPlaying(true)
        }

        const toggle = () => {
          if (tl.isActive()) {
            userPaused = true
            tl.pause()
            setPlaying(false)
            return
          }
          userPaused = false
          stopAt = null
          if (tl.time() >= TOTAL - 0.05) tl.restart()
          else tl.play()
          setPlaying(true)
        }

        playerRef.current = { tl, playAct, toggle }

        const io = new IntersectionObserver(
          ([entry]) => {
            visible = entry.isIntersecting
            sync()
          },
          { threshold: 0.5 },
        )
        io.observe(section)

        const onPlayAct = (e: Event) => playAct((e as CustomEvent<number>).detail)
        window.addEventListener(PLAY_ACT_EVENT, onPlayAct)

        cleanup = () => {
          io.disconnect()
          window.removeEventListener(PLAY_ACT_EVENT, onPlayAct)
          tl.kill()
        }
      }, section)

      const prevCleanup = cleanup
      cleanup = () => {
        prevCleanup?.()
        ctx.revert()
      }
      setReady(true)
      if (pendingAct.current !== null) {
        playerRef.current?.playAct(pendingAct.current)
        pendingAct.current = null
      }
    }

    const loader = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          loader.disconnect()
          void start()
        }
      },
      { rootMargin: '150% 0px' },
    )
    loader.observe(section)

    /* Si piden un acto antes de que GSAP esté listo, se reproduce al terminar de cargar. */
    const early = (e: Event) => {
      if (!playerRef.current) {
        pendingAct.current = (e as CustomEvent<number>).detail
        loader.disconnect()
        void start()
      }
    }
    window.addEventListener(PLAY_ACT_EVENT, early)

    return () => {
      cancelled = true
      loader.disconnect()
      window.removeEventListener(PLAY_ACT_EVENT, early)
      cleanup?.()
      playerRef.current = null
    }
  }, [])

  const toggleLabel = finished
    ? data.controls.replay
    : playing
      ? data.controls.pause
      : data.controls.play

  return (
    <section
      id="como-funciona"
      ref={sectionRef}
      className="scene-player border-line scroll-mt-14 border-t motion-reduce:hidden"
    >
      <div
        className={`mx-auto w-full max-w-6xl px-4 py-12 transition-opacity duration-500 md:px-8 md:py-14 ${ready ? 'opacity-100' : 'opacity-0'}`}
      >
        <div className="flex items-center justify-between gap-4">
          <p className="text-muted font-mono text-[11px] tracking-[.08em] uppercase">
            {data.eyebrow}
          </p>
          <button
            type="button"
            onClick={() => playerRef.current?.toggle()}
            className="text-ink hover:bg-paper -mr-2 flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[11px] tracking-[.08em] uppercase"
          >
            {finished ? <ReplayIcon /> : playing ? <PauseIcon /> : <PlayIcon />}
            {toggleLabel}
          </button>
        </div>

        <ol aria-label={data.eyebrow} className="mt-3 grid grid-cols-4 gap-2 sm:gap-4">
          {data.acts.map((act, i) => {
            const done = finished || i < active
            const current = !finished && i === active
            return (
              <li key={act.step}>
                <button
                  type="button"
                  onClick={() => playerRef.current?.playAct(i)}
                  aria-current={current ? 'step' : undefined}
                  className="group block w-full cursor-pointer py-2 text-left"
                >
                  <span className="bg-line block h-[3px] overflow-hidden rounded-full">
                    <i
                      data-g="fill"
                      className="bg-ink block h-full origin-left"
                      style={{ transform: 'scaleX(0)' }}
                    />
                  </span>
                  <span
                    className={`mt-2 flex items-start gap-1.5 font-mono text-[10px] leading-tight tracking-[.04em] uppercase transition-opacity group-hover:opacity-100 sm:text-[11px] ${current ? 'text-ink opacity-100' : done ? 'text-ink opacity-70' : 'text-ink opacity-45'}`}
                  >
                    <span className="grid h-[1.15em] w-3 shrink-0 place-items-center">
                      {done ? <Check className="size-3" /> : i + 1}
                    </span>
                    {act.step}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>

        <div className="mt-6 grid gap-4 lg:mt-8 lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-10">
          <div className="relative h-[5.75rem] lg:h-[17rem]">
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

          <div className="relative h-[470px] sm:h-[520px] lg:h-[520px]">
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
    </section>
  )
}

const ICON = {
  viewBox: '0 0 16 16',
  className: 'size-3.5',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

function PauseIcon() {
  return (
    <svg {...ICON}>
      <path d="M5.5 3.5v9M10.5 3.5v9" />
    </svg>
  )
}

function PlayIcon() {
  return (
    <svg {...ICON}>
      <path d="M5 3.5l7 4.5-7 4.5z" />
    </svg>
  )
}

function ReplayIcon() {
  return (
    <svg {...ICON}>
      <path d="M3 8a5 5 0 1 0 1.6-3.7M3 2.5v3h3" />
    </svg>
  )
}
