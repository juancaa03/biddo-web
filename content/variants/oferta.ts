import type { VariantContent } from '../types'

/** Contenido propio de la landing (`/` y `/oferta`): los tres sobres. */
export const oferta: VariantContent = {
  meta: {
    title: 'biddo · Tu oferta de licitación. Resuelta.',
    description:
      'Preparamos tu oferta de licitación completa con IA y revisión experta. Tú das el toque final. 350 € + IVA por licitación y un 1 % del importe de adjudicación solo si ganáis (máximo 3.000 € + IVA).',
  },
  hero: {
    headline: { lead: 'Tu oferta de licitación.', accent: '==Resuelta.==' },
    cta: 'Pide tu oferta',
    sub: 'Preparamos los tres sobres con IA y los revisa un experto, sin departamento de licitaciones. Tú solo das el toque final.',
  },
  proposalItems: [
    {
      title: 'Los tres sobres, preparados.',
      text: 'Administrativa, técnica y económica.',
    },
    { title: 'Revisión experta.', text: 'Nada sale sin que lo revise un experto.' },
    { title: 'Un 1 % solo si ganáis.', text: '350 € + IVA. Si no, nada más.' },
  ],
  howStep2Text: 'IA + revisión experta de los tres sobres.',
  priceIncludes: ['Tres sobres', 'Revisión experta', 'Lista para tu toque final'],
  faqWhatYouGet: {
    question: '¿Qué recibo?',
    answer:
      'Los tres sobres (documentación administrativa, memoria técnica y oferta económica) preparados y revisados por un experto. Tú los ajustas y los presentas.',
  },
  faqExtra: [
    {
      question: '¿Decidís vosotros el precio de mi oferta?',
      answer: 'No. La cifra la decides tú. Nosotros preparamos el documento.',
    },
  ],
}
