import type { VariantContent } from '../types'

/** Variante B (/oferta y /): los tres sobres. */
export const oferta: VariantContent = {
  meta: {
    title: 'biddo · Tu oferta de licitación. Resuelta.',
    description:
      'Preparamos tu oferta de licitación completa con IA y revisión humana. Tú das el toque final. 350 € + IVA.',
  },
  hero: {
    headline: { lead: 'Tu oferta de licitación.', accent: '==Resuelta.==' },
    cta: 'Pedir mi oferta',
    sub: 'Preparamos los tres sobres con IA y los revisa una persona. Tú solo das el toque final.',
  },
  proposalItems: [
    {
      title: 'Los tres sobres, preparados.',
      text: 'Administrativa, técnica y económica.',
    },
    { title: 'Revisión humana.', text: 'Nada sale sin que lo revise una persona.' },
    { title: 'Precio cerrado.', text: '350 € + IVA. Sin presupuestos.' },
  ],
  howStep2Text: 'IA + revisión humana de los tres sobres.',
  priceIncludes: ['Tres sobres', 'Revisión humana', 'Lista para tu toque final'],
  faqWhatYouGet: {
    question: '¿Qué recibo?',
    answer:
      'Los tres sobres (documentación administrativa, memoria técnica y oferta económica) preparados y revisados por una persona. Tú los ajustas y los presentas.',
  },
  faqExtra: [
    {
      question: '¿Decidís vosotros el precio de mi oferta?',
      answer: 'No. La cifra la decides tú. Nosotros preparamos el documento.',
    },
  ],
}
