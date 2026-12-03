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

/** Imagen Open Graph 1200×630: wordmark + titular del hero de la variante. */
export async function ogImage(variant: VariantId) {
  const { hero } = getLanding(variant)
  const accent = hero.headline.accent.replaceAll('==', '')
  const [lead, last] = [hero.headline.lead, accent]
  const hecha = last.replace(/\s*hecha\.?$/i, '')
  const [medium, semi] = await Promise.all([
    font('Geist-Medium.ttf'),
    font('Geist-SemiBold.ttf'),
  ])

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
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <BrandMark size={64} />
        <div style={{ fontSize: 44, fontWeight: 600, color: INK, letterSpacing: -2 }}>
          biddo
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div
          style={{
            fontSize: 94,
            fontWeight: 500,
            color: INK,
            letterSpacing: -4.5,
            lineHeight: 1.02,
          }}
        >
          {lead}
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: 94,
            fontWeight: 500,
            color: MUTED,
            letterSpacing: -4.5,
            lineHeight: 1.02,
          }}
        >
          <span>{hecha}</span>
          <span
            style={{
              marginLeft: 26,
              color: INK,
              padding: '0 10px',
              background: `linear-gradient(to bottom, transparent 54%, ${MARK} 54%, ${MARK} 92%, transparent 92%)`,
            }}
          >
            hecha.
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
