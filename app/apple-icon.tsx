import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

/** apple-touch-icon: iOS aplica su propia máscara, así que el amarillo va a sangre. */
export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        background: '#FFC93C',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#2B2D31',
        fontSize: 140,
        fontWeight: 700,
        lineHeight: 1,
        paddingBottom: 10,
      }}
    >
      b
    </div>,
    { ...size },
  )
}
