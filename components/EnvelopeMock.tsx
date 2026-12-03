import { mockCards, mockup } from '@/content/mockup'
import type { Scope } from '@/content/types'

/** 1 = preparando · 2 = revisado · 3 = listo para el toque final. */
export type MockStep = 1 | 2 | 3

const SOFT_SHADOW =
  'shadow-[0_1px_2px_rgba(43,45,49,.04),0_12px_32px_-16px_rgba(43,45,49,.14)]'
const STATUS =
  'absolute left-0 top-0 flex items-center gap-1.5 whitespace-nowrap font-mono text-xs transition duration-500 motion-reduce:transition-none'

function Check({ draw = false }: { draw?: boolean }) {
  return (
    <svg
      viewBox="0 0 12 12"
      className="size-3"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M2 6.5l2.5 2.5L10 3.5"
        className={
          draw
            ? 'transition-[stroke-dashoffset] delay-200 duration-500 [stroke-dasharray:12] [stroke-dashoffset:12] group-data-[step=2]/mock:[stroke-dashoffset:0] motion-reduce:transition-none'
            : ''
        }
      />
    </svg>
  )
}

function Line({ w, onMark = false }: { w: string; onMark?: boolean }) {
  return (
    <div
      className={`h-2 rounded-full transition-colors duration-500 ${onMark ? 'bg-line group-data-[step=2]/mock:bg-ink/20 group-data-[step=3]/mock:bg-ink/20' : 'bg-line'}`}
      style={{ width: w }}
    />
  )
}

function Doc() {
  return (
    <div className={`border-line rounded-2xl border bg-white p-5 ${SOFT_SHADOW}`}>
      <div className="border-line text-muted flex items-center justify-between border-b pb-3 font-mono text-[11px] tracking-[.08em] uppercase">
        <span>{mockup.envelopes.B}</span>
        <span className="text-ok flex items-center gap-1 opacity-0 transition duration-500 group-data-[step=2]/mock:opacity-100 group-data-[step=3]/mock:opacity-100 motion-reduce:transition-none">
          <Check />
          {mockup.reviewedTag}
        </span>
      </div>
      <p className="mt-4 text-[15px] font-semibold tracking-tight">{mockup.docTitle}</p>
      <div className="mt-3 space-y-2.5">
        <Line w="96%" />
        <Line w="88%" />
      </div>
      <div className="relative my-3">
        <span
          aria-hidden
          className="bg-mark absolute -inset-x-2 inset-y-0 origin-left scale-x-0 rounded-[3px] transition-transform duration-700 ease-out group-data-[step=2]/mock:scale-x-100 group-data-[step=3]/mock:scale-x-100 motion-reduce:transition-none"
        />
        <div className="relative space-y-2.5 py-2">
          <Line w="92%" onMark />
          <Line w="70%" onMark />
        </div>
      </div>
      <Line w="94%" />
      <span className="border-line text-muted group-data-[step=3]/mock:border-ink group-data-[step=3]/mock:text-ink mt-4 inline-block rounded-md border border-dashed px-2.5 py-1.5 font-mono text-[11px] transition duration-500 motion-reduce:transition-none">
        {mockup.placeholder}
      </span>
    </div>
  )
}

/**
 * Mockup ilustrativo de producto: documento con marcas de revisión + tarjetas
 * de sobres cuyo estado depende de `step` (los estilos cuelgan de `data-step`).
 */
export function EnvelopeMock({
  scope,
  step,
  docClassName = '',
  className = '',
}: {
  scope: Scope
  step: MockStep
  docClassName?: string
  className?: string
}) {
  const cards = mockCards(scope)

  return (
    <figure className={`group/mock ${className}`} data-step={step} aria-hidden="true">
      <div className={docClassName}>
        <Doc />
      </div>
      <ul className={`space-y-2.5 ${docClassName ? 'md:mt-3' : 'mt-3'}`}>
        {cards.map((card, i) => {
          const delay = { transitionDelay: `${i * 140}ms` }
          return (
            <li
              key={card.id}
              className={`border-line flex items-center gap-3 rounded-xl border bg-white p-2.5 md:p-3.5 ${SOFT_SHADOW}`}
            >
              <span className="border-line text-muted grid size-9 shrink-0 place-items-center rounded-lg border font-mono text-xs">
                {card.id}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-muted font-mono text-[10.5px] leading-snug tracking-[.08em] uppercase">
                  {card.label}
                </p>
                <div className="relative mt-1 h-4">
                  <span
                    style={delay}
                    className={`${STATUS} text-muted opacity-0 group-data-[step=1]/mock:opacity-100`}
                  >
                    <span className="bg-muted size-1.5 rounded-full group-data-[step=1]/mock:motion-safe:animate-pulse" />
                    {mockup.status.preparing}
                  </span>
                  <span
                    style={delay}
                    className={`${STATUS} text-ok translate-y-1 opacity-0 group-data-[step=2]/mock:translate-y-0 group-data-[step=2]/mock:opacity-100`}
                  >
                    <Check draw />
                    {mockup.status.reviewed}
                  </span>
                  <span
                    style={delay}
                    className={`${STATUS} translate-y-1 opacity-0 group-data-[step=3]/mock:translate-y-0 group-data-[step=3]/mock:opacity-100 ${card.final === 'ready' ? 'text-ink' : 'text-muted'}`}
                  >
                    {mockup.status[card.final]}
                  </span>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      <figcaption className="text-muted mt-3 font-mono text-[11px] tracking-wide">
        {mockup.caption}
      </figcaption>
    </figure>
  )
}
