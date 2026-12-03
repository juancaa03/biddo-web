import { OG_SIZE, ogImage } from '@/lib/og'

export const alt = 'biddo · Tu oferta de licitación, casi hecha'
export const size = OG_SIZE
export const contentType = 'image/png'

export default function Image() {
  return ogImage('organico')
}
