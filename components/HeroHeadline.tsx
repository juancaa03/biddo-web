import type { CSSProperties } from 'react'
import type { Headline } from '@/content/types'

const TOKENS = /(==[^=]+==)/g
const STEP_MS = 60

/** Cuenta las palabras animables (cada ==rotulador== cuenta como una unidad). */
function words(text: string) {
  return text
    .split(TOKENS)
    .flatMap((part) => (part.startsWith('==') ? [part] : part.split(/\s+/)))
    .filter(Boolean)
}

function Line({
  text,
  from,
  markDelay,
}: {
  text: string
  from: number
  markDelay: number
}) {
  let i = from
  return text.split(TOKENS).map((part, k) => {
    if (part.startsWith('==')) {
      const style = { '--i': i++, '--md': `${markDelay}ms` } as CSSProperties
      return (
        <span key={k} className="word inline-block" style={style}>
          <mark className="marker marker-anim">{part.slice(2, -2)}</mark>
        </span>
      )
    }
    return part.split(/(\s+)/).map((piece, j) =>
      piece.trim() === '' ? (
        piece && ' '
      ) : (
        <span
          key={`${k}-${j}`}
          className="word inline-block"
          style={{ '--i': i++ } as CSSProperties}
        >
          {piece}
        </span>
      ),
    )
  })
}

/**
 * H1 del hero: las palabras entran una a una y después el rotulador pinta la marca.
 * Primera parte en gris, segunda en tinta (la marca del rotulador es la clave).
 * El texto sigue siendo el titular completo (los spans no cambian lo que lee un lector de pantalla).
 */
export function HeroHeadline({
  value,
  className = '',
}: {
  value: Headline
  className?: string
}) {
  const lead = words(value.lead).length
  const total = lead + words(value.accent).length
  const markDelay = total * STEP_MS + 250

  return (
    <h1 className={`text-muted text-balance ${className}`}>
      <Line text={value.lead} from={0} markDelay={markDelay} />
      <span className="text-ink block">
        <Line text={value.accent} from={lead} markDelay={markDelay} />
      </span>
    </h1>
  )
}
