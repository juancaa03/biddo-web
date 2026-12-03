import type { Headline as HeadlineContent } from '@/content/types'
import { RichText } from './RichText'

type Props = {
  value: HeadlineContent
  as?: 'h1' | 'h2'
  /** La segunda parte baja a una línea propia (hero). */
  stacked?: boolean
  animateMarks?: boolean
  className?: string
}

/** Titular en dos partes: la primera en tinta, la segunda en gris suave. */
export function Headline({
  value,
  as: Tag = 'h2',
  stacked = false,
  animateMarks = false,
  className = '',
}: Props) {
  return (
    <Tag className={`text-ink text-balance ${className}`}>
      <RichText text={value.lead} animateMarks={animateMarks} />
      {stacked ? null : ' '}
      <span className={`text-muted ${stacked ? 'block' : ''}`}>
        <RichText text={value.accent} animateMarks={animateMarks} />
      </span>
    </Tag>
  )
}
