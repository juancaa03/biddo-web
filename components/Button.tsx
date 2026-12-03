import type { ComponentProps } from 'react'

/** Botón principal: fondo amarillo, texto en tinta (el amarillo nunca es color de texto). */
export function Button({
  className = '',
  type = 'button',
  ...props
}: ComponentProps<'button'>) {
  return (
    <button
      type={type}
      className={`border-ink/10 bg-mark text-ink inline-flex cursor-pointer items-center justify-center rounded-xl border font-semibold shadow-[0_1px_0_rgba(43,45,49,.08)] transition duration-200 hover:-translate-y-px hover:shadow-[0_10px_24px_-12px_rgba(43,45,49,.5)] active:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${className}`}
      {...props}
    />
  )
}
