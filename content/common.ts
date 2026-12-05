/** Pie de los datos publicados (una sola vez, al final de Problema). Texto de Juanca (4/12). */
const dataSource = 'Más de 50 conversaciones con empresas del sector, noviembre 2026.'

/** Bloques idénticos en A y B. Editar aquí cambia las dos variantes. */
export const common = {
  eyebrow: { audience: 'Para pymes de obras y servicios' },
  outreach: { for: 'Para', closes: 'cierra el' },
  priceNote: '350 € + IVA por licitación',
  hook: {
    figure: '7 de cada 10',
    text: 'pymes que encuestamos dedican ==más de 30 horas== a cada oferta.',
  },
  problem: {
    headline: { lead: 'Preparar una oferta.', accent: '==Una semana perdida==.' },
    items: [
      {
        title: '30 horas por oferta.',
        text: 'Y la memoria técnica se lleva la mayor parte.',
      },
      {
        title: 'Un error y fuera.',
        text: 'Casi la mitad ha quedado excluida alguna vez.',
      },
      {
        title: 'Consultoras caras y ocupadas.',
        text: 'Y si ya trabajan para tu competidor, para ti no.',
      },
      {
        title: 'ChatGPT no conoce tu pliego.',
        text: '6 de cada 10 que lo usan siguen pagando una consultora.',
      },
    ],
    source: dataSource,
  },
  comparison: {
    headline: { lead: 'Tres formas de hacerlo.', accent: 'Y ==la tuya==.' },
    columns: ['Hacerlo tú', 'Consultora', 'ChatGPT', 'biddo'],
    rows: [
      {
        label: 'Tu tiempo',
        cells: ['Decenas de horas', 'Poco', 'Muchas horas igual', 'Solo el toque final'],
      },
      {
        label: 'Precio',
        cells: [
          'Tus horas',
          'Desde 700 €, a presupuesto',
          'Barato',
          '350 € + IVA cerrado',
        ],
      },
      { label: 'Conoce el pliego', cells: ['Sí', 'Sí', 'No', 'Sí'] },
      { label: 'Revisión humana', cells: ['Tú', 'Sí', 'No', 'Sí'] },
    ],
  },
  proposalHeadline: {
    lead: 'Nosotros, el trabajo pesado.',
    accent: 'Tú, el ==toque final==.',
  },
  how: {
    title: 'Cómo funciona',
    step1: { title: 'Envías la licitación.', text: 'Enlace o pliegos.' },
    step2Title: 'La preparamos.',
    step3: { title: 'Das el toque final.', text: 'Ajustas y presentas.' },
  },
  priceOptional: {
    title: 'Exclusividad (opcional).',
    text: 'No preparamos esa licitación para tus competidores.',
  },
  faq: {
    title: 'Preguntas frecuentes',
    onTime: {
      question: '¿Llegáis a tiempo?',
      answer:
        'Nos dices cuándo cierra la licitación y trabajamos con ese plazo, dejándote margen para revisarla antes de presentarla.',
    },
    whatToSend: {
      question: '¿Qué tengo que enviaros?',
      answer:
        'El enlace o los pliegos y la información de tu empresa que pida la licitación (solvencia, medios, referencias). Si falta algo, te lo pedimos nosotros.',
    },
    why: {
      question: '¿Por qué tengo que revisarla yo?',
      answer:
        'Porque nadie conoce tu empresa como tú. Nosotros hacemos el trabajo pesado; tú aportas los detalles que marcan la diferencia.',
    },
    exclusivity: {
      question: '¿Qué es la exclusividad?',
      answer:
        'Si la eliges, no preparamos esa misma licitación para ninguna otra empresa.',
    },
    confidential: {
      question: '¿Es confidencial mi información?',
      answer: 'Sí. Nunca compartimos tu documentación con otras empresas.',
    },
    how: {
      question: '¿Cómo lo pido?',
      answer:
        'Rellenas el formulario con tu email y tu próxima licitación (y su enlace, si lo tienes). Te contactamos en menos de 24 h laborables para revisar el pliego y confirmarte plazo y precio. No hay pago online.',
    },
  },
  finalCta: {
    headline: { lead: 'Tu próxima licitación.', accent: 'Sin perder ==la semana==.' },
    text: 'Te contactamos en menos de 24 h laborables para revisar el pliego y confirmarte plazo y precio.',
    note: 'Sin pago online.',
  },
  form: {
    title: 'Cuéntanos tu licitación',
    text: 'Te contactamos en menos de 24 h laborables para revisar el pliego y confirmarte plazo y precio.',
    email: { label: 'Email', placeholder: 'tu@empresa.com' },
    nextTender: {
      label: '¿Cuándo es tu próxima licitación?',
      options: [
        { value: 'este-mes', label: 'Este mes' },
        { value: '1-3-meses', label: 'En 1–3 meses' },
        { value: 'sin-fecha', label: 'Sin fecha' },
      ],
    },
    phone: {
      label: 'Teléfono (opcional)',
      placeholder: '600 000 000',
      invalid: 'Revisa el teléfono.',
    },
    tenderUrl: {
      label: 'Enlace a la licitación (opcional)',
      placeholder: 'https://…',
      invalid: 'Revisa el enlace.',
    },
    exclusivity: 'Me interesa la exclusividad',
    privacy: {
      before: 'Acepto la ',
      link: 'política de privacidad',
      after: ' y que me contacten por esta solicitud',
    },
    submit: 'Enviar solicitud',
    note: 'Sin pago online.',
    sending: 'Enviando…',
    close: 'Cerrar',
    invalidEmail: 'Revisa tu email.',
    nextTenderRequired: 'Elige una opción.',
    privacyRequired: 'Acepta la política de privacidad para continuar.',
    success: {
      title: 'Recibido.',
      text: 'Te contactamos en menos de 24 h laborables para revisar el pliego y confirmarte plazo y precio.',
    },
    error: 'Algo ha fallado. Inténtalo de nuevo o escríbenos a {email}.',
  },
  footer: {
    tagline: 'Ofertas de licitación con IA y revisión humana',
    links: { legal: 'Aviso legal', privacy: 'Privacidad', contact: 'Contacto' },
  },
} as const
