import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { getLanding } from '@/content'
import type { VariantId } from '@/content/types'

export const OG_SIZE = { width: 1200, height: 630 }

const INK = '#2B2D31'
const MUTED = '#5F6168'
const MARK = '#FFC93C'

async function font(file: string) {
  return readFile(join(process.cwd(), 'assets/fonts', file))
}

/** Marca provisional: "b" en tinta sobre cuadrado amarillo de esquinas suaves. */
export function BrandMark({ size }: { size: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        background: MARK,
        borderRadius: size * 0.22,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: INK,
        fontSize: size * 0.78,
        fontWeight: 600,
        lineHeight: 1,
        paddingBottom: size * 0.06,
      }}
    >
      b
    </div>
  )
}

/** Imagen Open Graph 1200×630: logo + titular del hero de la variante. */
export async function ogImage(variant: VariantId) {
  const { hero } = getLanding(variant)
  const lead = hero.headline.lead
  /* La parte marcada (==Resuelta.==) va en tinta con rotulador; el resto, si lo hay, en tinta. */
  const marked = hero.headline.accent.match(/==(.+?)==/)?.[1] ?? hero.headline.accent
  const [medium, semi, svg] = await Promise.all([
    font('Geist-Medium.ttf'),
    font('Geist-SemiBold.ttf'),
    readFile(join(process.cwd(), 'public/brand/logo-dark.svg')),
  ])
  const logo = `data:image/svg+xml;base64,${svg.toString('base64')}`

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        background: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '72px 84px',
        fontFamily: 'Geist',
      }}
    >
      <div style={{ display: 'flex' }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse (satori) */}
        <img src={logo} alt="biddo" width={Math.round((72 * 2801) / 820)} height={72} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div
          style={{
            fontSize: 94,
            fontWeight: 500,
            color: MUTED,
            letterSpacing: -4.5,
            lineHeight: 1.02,
          }}
        >
          {lead}
        </div>
        <div style={{ display: 'flex' }}>
          <span
            style={{
              fontSize: 94,
              fontWeight: 500,
              color: INK,
              letterSpacing: -4.5,
              lineHeight: 1.02,
              padding: '0 10px',
              marginLeft: -10,
              background: `linear-gradient(to bottom, transparent 54%, ${MARK} 54%, ${MARK} 92%, transparent 92%)`,
            }}
          >
            {marked}
          </span>
        </div>
      </div>

      <div style={{ fontSize: 28, color: MUTED, letterSpacing: -0.5 }}>
        Preparamos tu licitación con IA y revisión humana · 350 € + IVA
      </div>
    </div>,
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Geist', data: medium, weight: 500, style: 'normal' },
        { name: 'Geist', data: semi, weight: 600, style: 'normal' },
      ],
    },
  )
}
