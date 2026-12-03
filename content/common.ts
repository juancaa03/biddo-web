/** Pie de los datos publicados (gancho y Problema). Texto de Juanca (4/12). */
const dataSource = 'Más de 50 conversaciones con empresas del sector, noviembre 2026.'

/** Bloques idénticos en A y B. Editar aquí cambia las dos variantes. */
export const common = {
  eyebrow: { audience: 'Para pymes de obras y servicios' },
  priceNote: '350 € + IVA por licitación',
  hook: {
    figure: '7 de cada 10',
    text: 'pymes que encuestamos dedican ==más de 30 horas== a cada oferta.',
    source: dataSource,
  },
  problem: {
    headline: { lead: 'Preparar una oferta.', accent: '==Una semana perdida==.' },
    items: [
      {
        title: '30 horas por oferta.',
        text: '7 de cada 10 pymes encuestadas. Y la memoria técnica se lleva la mayor parte.',
      },
      {
        title: 'Un error y fuera.',
        text: 'Casi la mitad ha quedado excluida alguna vez.',
      },
      {
        title: 'Consultoras caras y ocupadas.',
        text: 'Y en cada licitación solo trabajan para uno.',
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
        cells: ['Tus horas', 'A presupuesto', 'Barato', '350 € + IVA cerrado'],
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
    title: 'Exclusividad.',
    text: 'No preparamos esa licitación para tus competidores.',
  },
  faq: {
    title: 'Preguntas frecuentes',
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
    when: {
      question: '¿Cuándo estará disponible?',
      answer:
        'Aún no. Abriremos por tandas; si te apuntas, te avisamos antes que a nadie.',
    },
  },
  finalCta: {
    headline: { lead: 'Tu próxima licitación.', accent: 'Sin perder ==la semana==.' },
    text: 'Abriremos por tandas. Apúntate y ten acceso prioritario.',
  },
  form: {
    title: 'Reserva tu acceso prioritario',
    text: 'Aún no hemos abierto. Te avisamos antes que a nadie. Sin compromiso.',
    email: { label: 'Email', placeholder: 'tu@empresa.com' },
    nextTender: {
      label: '¿Cuándo es tu próxima licitación?',
      options: [
        { value: 'este-mes', label: 'Este mes' },
        { value: '1-3-meses', label: 'En 1–3 meses' },
        { value: 'sin-fecha', label: 'Sin fecha' },
      ],
    },
    exclusivity: 'Me interesa la exclusividad',
    privacy: {
      before: 'Acepto la ',
      link: 'política de privacidad',
      after: ' y que me avisen por email cuando abra',
    },
    submit: 'Apuntarme',
    sending: 'Enviando…',
    close: 'Cerrar',
    invalidEmail: 'Revisa tu email.',
    nextTenderRequired: 'Elige una opción.',
    privacyRequired: 'Acepta la política de privacidad para continuar.',
    success: {
      title: '¡Apuntado!',
      text: 'Te escribiremos cuando abramos las primeras plazas.',
    },
    error: 'Algo ha fallado. Inténtalo de nuevo o escríbenos a {email}.',
  },
  footer: {
    tagline: 'biddo · Ofertas de licitación con IA y revisión humana',
    links: { legal: 'Aviso legal', privacy: 'Privacidad', contact: 'Contacto' },
  },
} as const
