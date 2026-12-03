import { Fragment } from 'react'

const TOKENS = /(\*\*[^*]+\*\*|==[^=]+==)/g

/**
 * Renderiza el marcado ligero de `content/`:
 * **negrita** y ==rotulador== (subrayado amarillo de palabra clave).
 */
export function RichText({
  text,
  animateMarks = false,
}: {
  text: string
  animateMarks?: boolean
}) {
  return (
    <>
      {text.split(TOKENS).map((part, i) => {
        if (part.startsWith('**'))
          return (
            <strong key={i} className="font-semibold">
              {part.slice(2, -2)}
            </strong>
          )
        if (part.startsWith('=='))
          return (
            <mark key={i} className={animateMarks ? 'marker marker-anim' : 'marker'}>
              {part.slice(2, -2)}
            </mark>
          )
        return <Fragment key={i}>{part}</Fragment>
      })}
    </>
  )
}
