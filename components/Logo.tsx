import Image from 'next/image'
import Link from 'next/link'

/** Logotipo de biddo (SVG) enlazado a la portada. `dark` = tinta, para fondos claros. */
export function Logo({
  height = 28,
  className,
}: {
  height?: number
  className?: string
}) {
  const width = Math.round((height * 2801) / 820)
  return (
    <Link href="/" className={className} aria-label="biddo">
      <Image
        src="/brand/logo-dark.svg"
        alt="biddo"
        width={width}
        height={height}
        priority
        unoptimized
        style={{ height, width: 'auto' }}
      />
    </Link>
  )
}
