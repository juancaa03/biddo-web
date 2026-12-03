import type { Scope } from './types'

/** Microcopy del mockup de producto (ilustrativo; no es una captura real). */
export const mockup = {
  caption: 'Ejemplo ilustrativo.',
  docTitle: '3. Metodología de ejecución',
  placeholder: 'Aquí van los datos de tu empresa',
  reviewedTag: 'Revisado',
  status: {
    preparing: 'Preparando…',
    reviewed: 'Revisado',
    ready: 'Listo para tu toque final',
    pendingFigure: 'Pendiente de tu cifra',
  },
  envelopes: {
    A: 'Sobre A · Documentación administrativa',
    B: 'Sobre B · Memoria técnica',
    C: 'Sobre C · Oferta económica',
  },
} as const

export type MockCard = {
  id: 'A' | 'B' | 'C'
  label: string
  /** Estado final: "ready" o, para la oferta económica, "pendingFigure" (la cifra la decide el cliente). */
  final: 'ready' | 'pendingFigure'
}

/** A (memoria) solo muestra la memoria técnica; B muestra los tres sobres. */
export function mockCards(scope: Scope): MockCard[] {
  if (scope === 'memoria') return [{ id: 'B', label: mockup.envelopes.B, final: 'ready' }]
  return [
    { id: 'A', label: mockup.envelopes.A, final: 'ready' },
    { id: 'B', label: mockup.envelopes.B, final: 'ready' },
    { id: 'C', label: mockup.envelopes.C, final: 'pendingFigure' },
  ]
}
