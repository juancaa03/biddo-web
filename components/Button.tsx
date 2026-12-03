import type { ComponentProps } from 'react'
import Link from 'next/link'

type Props = ComponentProps<'button'> & {
  /** `solid`: amarillo fijo. `marker`: amarillo y, en hover, un trazo de rotulador más oscuro + flecha que avanza. */
  variant?: 'solid' | 'marker'
}

function Arrow() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-4 transition-transform duration-300 ease-out group-hover:translate-x-1.5 group-focus-visible:translate-x-1.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M2.5 8h10M8.5 3.5L13 8l-4.5 4.5" />
    </svg>
  )
}

const BASE =
  'border-ink/10 bg-mark text-ink inline-flex cursor-pointer items-center justify-center rounded-xl border font-semibold shadow-[0_1px_0_rgba(43,45,49,.08)]'

/**
 * Botón principal. El amarillo nunca es color de texto: solo fondo (texto en tinta).
 */
export function Button({
  className = '',
  type = 'button',
  variant = 'solid',
  children,
  ...props
}: Props) {
  if (variant === 'marker') {
    return (
      <button
        type={type}
        className={`${BASE} group relative isolate gap-2.5 overflow-hidden ${className}`}
        {...props}
      >
        <span
          aria-hidden
          className="bg-mark-deep absolute -inset-x-3 inset-y-0 -z-10 origin-left scale-x-0 -skew-x-12 transition-transform duration-300 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none"
        />
        {children}
        <Arrow />
      </button>
    )
  }

  return (
    <button
      type={type}
      className={`${BASE} transition duration-200 hover:-translate-y-px hover:shadow-[0_10px_24px_-12px_rgba(43,45,49,.5)] active:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

/** Enlace con el aspecto del botón principal (`marker`): para navegar, no para abrir el formulario. */
export function ButtonLink({
  className = '',
  children,
  ...props
}: ComponentProps<typeof Link>) {
  return (
    <Link
      className={`${BASE} group relative isolate gap-2.5 overflow-hidden ${className}`}
      {...props}
    >
      <span
        aria-hidden
        className="bg-mark-deep absolute -inset-x-3 inset-y-0 -z-10 origin-left scale-x-0 -skew-x-12 transition-transform duration-300 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none"
      />
      {children}
      <Arrow />
    </Link>
  )
}
