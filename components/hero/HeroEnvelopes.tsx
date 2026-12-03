import type { CSSProperties } from 'react'
import { getScene } from '@/content/scene'
import type { Scope } from '@/content/types'
import { Check } from '../scene/artifacts'
import { ParallaxStage } from './ParallaxStage'

type Slot = {
  left: number
  top: number
  width: number
  /** Rotación final, y rotación mientras caen/se apilan. */
  rf: number
  r0: number
  depth: number
  z: number
  delay: number
  /** Altura de la etiqueta en el sobre (%): evita que otro sobre la tape. */
  label: number
  /** Posición horizontal de la etiqueta (%); en B se desplaza para dejar sitio al sello. */
  labelX?: number
}

/** Posición de cada sobre (en % del lienzo). B va delante; en variante A solo hay B. */
const SLOTS: Record<'A' | 'B' | 'C', Slot> = {
  A: {
    left: 0,
    top: 2,
    width: 64,
    rf: -7,
    r0: 5,
    depth: 0.6,
    z: 10,
    delay: 0,
    label: 19,
  },
  B: {
    left: 17,
    top: 27,
    width: 64,
    rf: 1.5,
    r0: -3,
    depth: 1,
    z: 30,
    delay: 90,
    label: 72,
    labelX: 33,
  },
  C: {
    left: 36,
    top: 52,
    width: 64,
    rf: 6,
    r0: 7,
    depth: 1.5,
    z: 20,
    delay: 180,
    label: 74,
  },
}
const SINGLE: Slot = {
  left: 14,
  top: 24,
  width: 72,
  rf: 1.5,
  r0: -3,
  depth: 1,
  z: 30,
  delay: 0,
  label: 72,
}

const ASPECT = 9 / 14

function Envelope({
  id,
  slot,
  label,
  stamp,
  center,
}: {
  id: string
  slot: Slot
  label: string
  stamp?: string
  /** Posición del sobre B (la pila se forma sobre él), para calcular el desplazamiento inicial. */
  center: Slot
}) {
  const height = slot.width * ASPECT
  const cHeight = center.width * ASPECT
  /* Desplazamiento inicial (pila) respecto a la posición final, en % del propio sobre. */
  const sx =
    ((center.left - slot.left + (center.width - slot.width) / 2) / slot.width) * 100
  const sy = ((center.top - slot.top + (cHeight - height) / 2) / height) * 100

  const style = {
    left: `${slot.left}%`,
    top: `${slot.top}%`,
    width: `${slot.width}%`,
    zIndex: slot.z,
    '--depth': slot.depth,
  } as CSSProperties
  const motion = {
    '--sx': `${sx}%`,
    '--sy': `${sy}%`,
    '--r0': `${slot.r0}deg`,
    '--rf': `${slot.rf}deg`,
    '--delay': `${slot.delay}ms`,
  } as CSSProperties

  return (
    <div className="par absolute" style={style}>
      <div className="env" style={motion}>
        <div className="border-ink/20 shadow-soft relative aspect-[14/9] rounded-lg border bg-white">
          <svg
            viewBox="0 0 140 90"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full"
            fill="none"
            aria-hidden
          >
            <path
              d="M0.5 89.5L62 47M139.5 89.5L78 47"
              stroke="#B4B6BB"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M1 1H139L70 52Z"
              fill="#F5F5F6"
              stroke="#B4B6BB"
              strokeWidth="1"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <span
            style={{ top: `${slot.label}%`, left: `${slot.labelX ?? 50}%` }}
            className="border-ink/25 text-ink absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-[0.8cqw] border bg-white px-[2.4cqw] py-[1cqw] font-mono text-[clamp(6px,2cqw,10px)] tracking-[.08em] uppercase"
          >
            <span className="text-muted @max-[300px]:hidden">{label}</span>
            <b className="text-[clamp(8px,2.9cqw,15px)] leading-none font-semibold">
              {id}
            </b>
          </span>
          {stamp && (
            <span className="stamp border-ink bg-mark text-ink absolute right-[5%] bottom-[8%] flex items-center gap-1 rounded-md border-[1.5px] px-[2.2cqw] py-[0.9cqw] font-mono text-[clamp(5px,2.1cqw,11px)] font-medium tracking-[.1em] uppercase">
              <Check className="size-[1.1em]" />
              {stamp}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

/**
 * Sobres del hero: caen, se apilan y se abren en abanico; un sello "Revisado" se estampa en B.
 * Sin contenido detallado (eso lo cuenta la escena). Variante A: solo el sobre B.
 */
export function HeroEnvelopes({ scope }: { scope: Scope }) {
  const { hero } = getScene(scope)
  const single = hero.envelopes.length === 1

  return (
    <figure aria-hidden="true" className="max-sm:contents">
      <ParallaxStage className="@container pointer-events-none relative aspect-[1/0.95] w-[27%] max-w-[140px] max-sm:absolute max-sm:top-[4.9rem] max-sm:right-4 sm:pointer-events-auto sm:mx-auto sm:w-full sm:max-w-[520px]">
        {hero.envelopes.map((id) => (
          <Envelope
            key={id}
            id={id}
            slot={single ? SINGLE : SLOTS[id]}
            center={single ? SINGLE : SLOTS.B}
            label={hero.envelopeLabel}
            stamp={id === 'B' ? hero.stamp : undefined}
          />
        ))}
      </ParallaxStage>
    </figure>
  )
}
