import { OG_SIZE, ogImage } from '@/lib/og'

export const alt = 'biddo · Tu memoria técnica, casi hecha'
export const size = OG_SIZE
export const contentType = 'image/png'

export default function Image() {
  return ogImage('memoria')
}
