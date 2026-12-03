import type { VariantContent } from '../types'

/** Variante A (/memoria): solo la memoria técnica. */
export const memoria: VariantContent = {
  meta: {
    title: 'biddo · Tu memoria técnica. Resuelta.',
    description:
      'Redactamos tu memoria técnica de licitación con IA y revisión humana. Tú das el toque final. 350 € + IVA.',
  },
  hero: {
    headline: { lead: 'Tu memoria técnica.', accent: '==Resuelta.==' },
    cta: 'Pedir mi memoria',
    sub: 'La redactamos con IA a partir del pliego y la revisa una persona. Tú solo das el toque final.',
  },
  proposalItems: [
    { title: 'Memoria a medida del pliego.', text: 'Escrita según lo que puntúa.' },
    { title: 'Revisión humana.', text: 'Nada sale sin que lo revise una persona.' },
    { title: 'Precio cerrado.', text: '350 € + IVA. Sin presupuestos.' },
  ],
  howStep2Text: 'IA + revisión humana de la memoria.',
  priceIncludes: ['Memoria técnica', 'Revisión humana', 'Lista para tu toque final'],
  faqWhatYouGet: {
    question: '¿Qué recibo?',
    answer:
      'La memoria técnica redactada según los criterios del pliego y revisada por una persona. Tú la ajustas a tu empresa y la presentas.',
  },
  faqExtra: [],
}
