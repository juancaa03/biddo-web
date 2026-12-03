import type { ReactNode } from 'react'
import type { SceneData } from '@/content/scene'

/** Tamaño del lienzo de diseño (px). Todo lo de abajo está maquetado en estas medidas. */
export const ART_W = 400
export const ART_H = 500

const MONO = 'font-mono text-[9.5px] uppercase leading-[13px] tracking-[.08em] text-muted'
const BODY = 'text-[11.5px] leading-[18px] text-ink/85'
const BODY_INK = 'text-[11.5px] leading-[18px] text-ink'
const DOC =
  'absolute left-[10px] top-[15px] h-[470px] w-[380px] isolate rounded-[14px] border border-line bg-white px-[26px] pt-[26px] shadow-soft will-change-transform'

/*
 * Reglas de estas piezas:
 * - El estado NATURAL (sin JS ni GSAP) es el estado final de cada elemento.
 * - `animated` añade capas que solo existen en la escena (cubiertas de "escritura",
 *   línea de lectura, chip alterno). GSAP fija el estado inicial y anima hacia el natural.
 * - No usar clases scale o translate de Tailwind en lo que anima GSAP (usa `transform`).
 */

export function Check({ className = 'size-3' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M2 6.5l2.5 2.5L10 3.5" />
    </svg>
  )
}

function Lines({ lines }: { lines: string[] }) {
  return lines.map((l) => (
    <span key={l} className="block whitespace-nowrap">
      {l}
    </span>
  ))
}

/* ───────────── Acto 1 · el pliego ───────────── */

export function PliegoDoc({
  data,
  animated,
}: {
  data: SceneData['pliego']
  animated: boolean
}) {
  return (
    <div data-g="pliego" className={DOC}>
      <p className={MONO}>{data.header}</p>
      <h3 className="mt-3 text-[15px] leading-tight font-semibold tracking-tight">
        {data.title}
      </h3>
      <p className="text-muted mt-1 text-[11px] leading-[14px]">{data.subtitle}</p>

      <p className={`mt-4 font-semibold ${BODY_INK}`}>{data.section}</p>
      <div className={BODY}>
        <Lines lines={data.intro} />
      </div>

      {data.criteria.map((c, i) => (
        <div key={i} className={`relative -mx-1.5 mt-2 px-1.5 ${BODY_INK}`}>
          <i
            data-g={`hl-${i + 1}`}
            className="bg-mark absolute inset-0 -z-10 origin-left rounded-[3px]"
          />
          <Lines lines={c} />
        </div>
      ))}
      <p className={`mt-2 ${BODY}`}>{data.economic}</p>

      <p className={`mt-4 font-semibold ${BODY_INK}`}>{data.section2}</p>
      <div className={BODY}>
        <Lines lines={data.closing} />
      </div>

      {animated && (
        <i
          data-g="scan"
          className="bg-mark absolute inset-x-0 top-0 h-[2px] shadow-[0_0_22px_6px_rgba(255,201,60,.55)]"
        />
      )}

      <span className="border-line text-ink shadow-soft absolute -top-3 right-5 grid rounded-full border bg-white px-2.5 py-1 font-mono text-[10px]">
        {animated && (
          <span
            data-g="chip-reading"
            className="text-muted col-start-1 row-start-1 flex items-center gap-1.5"
          >
            <span className="bg-muted size-1.5 rounded-full" />
            {data.reading}
          </span>
        )}
        <span
          data-g="chip-done"
          className="text-ok col-start-1 row-start-1 flex items-center gap-1"
        >
          <Check className="size-2.5" />
          {data.detected}
        </span>
      </span>
    </div>
  )
}

/* ───────────── Actos 2 y 3 · la memoria (y su revisión) ───────────── */

/** Línea que se "escribe": una cubierta blanca con cursor se desplaza y deja ver el texto. */
function Typed({
  d,
  animated,
  children,
  className = '',
}: {
  d: number
  animated: boolean
  children: ReactNode
  className?: string
}) {
  return (
    <span className={`relative block overflow-hidden whitespace-nowrap ${className}`}>
      {children}
      {animated && (
        <i data-g="cv" data-d={d} className="absolute inset-0 bg-white">
          <b data-g="caret" className="bg-ink absolute inset-y-[2px] left-0 w-[1.5px]" />
        </i>
      )}
    </span>
  )
}

export function MemoriaDoc({
  data,
  animated,
  marks = true,
  note = true,
}: {
  data: SceneData['memoria']
  animated: boolean
  /** Muestra el rotulador sobre las frases clave. */
  marks?: boolean
  /** Muestra la nota de revisión al margen. */
  note?: boolean
}) {
  let mark = 0
  const renderLine = (line: string) =>
    line.split('==').map((part, i) =>
      i % 2 === 1 ? (
        <span key={i} className="relative">
          {marks && (
            <i
              data-g={`mk-${++mark}`}
              className="bg-mark absolute -inset-x-[2px] -inset-y-px -z-10 origin-left rounded-[2px]"
            />
          )}
          {part}
        </span>
      ) : (
        part
      ),
    )

  return (
    <div data-g="memoria" className={DOC}>
      <p className={MONO}>{data.header}</p>
      <h3 className="mt-3 text-[15px] leading-tight font-semibold tracking-tight">
        {data.title}
      </h3>
      {data.sections.map((s) => (
        <div key={s.heading} className="mt-4">
          <Typed d={1} animated={animated} className={`font-semibold ${BODY_INK}`}>
            {s.heading}
          </Typed>
          {s.lines.map((l) => (
            <Typed key={l} d={1.1} animated={animated} className={BODY}>
              {renderLine(l)}
            </Typed>
          ))}
        </div>
      ))}

      {note && (
        <div
          data-g="note"
          className="border-line shadow-soft absolute inset-x-6 bottom-5 flex items-center gap-3 rounded-xl border bg-white p-3"
        >
          <span
            data-g="note-check"
            className="bg-ok grid size-7 shrink-0 place-items-center rounded-full text-white"
          >
            <Check className="size-3.5" />
          </span>
          <div>
            <p className="text-ok font-mono text-[10px] leading-[13px] tracking-[.08em] uppercase">
              {data.note.label}
            </p>
            <p className="text-muted text-[12px] leading-[16px]">{data.note.text}</p>
          </div>
        </div>
      )}
    </div>
  )
}

/* ───────────── Acto 4 · los sobres y tu toque final ───────────── */

function EnvIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 -12 34 36"
      className="h-8 w-[30px] shrink-0 overflow-visible"
      fill="none"
      aria-hidden
    >
      <rect
        x="1"
        y="1"
        width="32"
        height="22"
        rx="3.5"
        className="stroke-ink/70 fill-white"
        strokeWidth="1.5"
      />
      <path
        data-g={open ? undefined : 'flap'}
        d="M1.8 2 L17 13.5 L32.2 2"
        className="stroke-ink/70"
        strokeWidth="1.5"
        strokeLinejoin="round"
        style={
          open ? { transformOrigin: '17px 1px', transform: 'scaleY(-1)' } : undefined
        }
      />
    </svg>
  )
}

function Cursor({ tag }: { tag: string }) {
  return (
    <div
      data-g="cursor"
      className="pointer-events-none absolute top-[58%] left-[56%] z-10"
    >
      <svg width="18" height="22" viewBox="0 0 18 22" aria-hidden>
        <path
          d="M1.5 1.5v16.2l4.4-3.9 3.1 7 3.1-1.4-3.1-6.9 5.9-.4z"
          fill="#2b2d31"
          stroke="#fff"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
      <span
        data-g="cursor-tag"
        className="bg-mark text-ink absolute top-[17px] left-[14px] rounded px-1.5 py-0.5 font-mono text-[10px] font-medium whitespace-nowrap"
      >
        {tag}
      </span>
    </div>
  )
}

export function Envelopes({
  data,
  animated,
}: {
  data: SceneData['envelopes']
  animated: boolean
}) {
  return (
    <div data-g="env" className="absolute inset-0">
      <div className="absolute inset-x-[28px] inset-y-0 flex flex-col justify-center gap-2.5">
        {data.cards.map((card) => (
          <div
            key={card.id}
            data-g="env-card"
            className="border-line shadow-soft flex min-h-14 items-center gap-3 rounded-xl border bg-white px-3.5 py-2 will-change-transform"
          >
            <EnvIcon open={card.status === 'pending'} />
            <p className="text-muted min-w-0 flex-1 font-mono text-[10px] leading-[13px] tracking-[.08em] uppercase">
              {card.label}
            </p>
            {card.status === 'closed' ? (
              <span
                data-g="env-chip"
                className="text-ok flex shrink-0 items-center gap-1 font-mono text-[11px]"
              >
                <Check />
                {data.closed}
              </span>
            ) : (
              <span
                data-g="env-pending"
                className="border-ink/40 text-ink shrink-0 rounded border border-dashed px-1.5 py-0.5 font-mono text-[11px]"
              >
                {data.pending}
              </span>
            )}
          </div>
        ))}

        <div
          data-g="field"
          className="border-line shadow-soft mt-2.5 rounded-xl border bg-white p-3.5"
        >
          <p className={MONO}>{data.field.label}</p>
          <div className="border-line relative mt-2 flex h-9 items-center rounded-lg border bg-white px-3 text-[13px] font-medium">
            <span className="relative inline-block overflow-hidden whitespace-nowrap">
              {data.field.value}
              {animated && (
                <i data-g="typed" className="absolute inset-0 bg-white">
                  <b
                    data-g="caret"
                    className="bg-ink absolute inset-y-[1px] left-0 w-[1.5px]"
                  />
                </i>
              )}
            </span>
            <i
              data-g="ring"
              className="border-ink/80 pointer-events-none absolute -inset-[3px] rounded-[11px] border-2"
            />
            <Cursor tag={data.cursorTag} />
          </div>
        </div>
      </div>
    </div>
  )
}
