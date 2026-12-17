/** Pie de los datos publicados (una sola vez, al final de Problema). Texto de Juanca (12/12). */
const dataSource = 'Diseñado con el feedback de más de 50 empresas del sector.'

/** Bloques idénticos en A y B. Editar aquí cambia las dos variantes. */
export const common = {
  eyebrow: { audience: 'Para pymes de obras y servicios' },
  outreach: {
    for: 'Para',
    closes: 'cierra el',
    /** Cierra en menos de 8 días hábiles: no se acepta; se ofrece avisar de la siguiente. */
    late: 'Esta licitación cierra demasiado pronto para prepararla bien. ¿Te avisamos de la siguiente?',
    closed: 'Esta licitación ya ha cerrado. ¿Te avisamos de la siguiente?',
    cta: 'Avísame de la siguiente',
    /** Canal «recurrentes» (`?c=r-…`): sin licitación concreta; la franja va en catalán. */
    recurrent: {
      for: 'Per a',
      text: 'la vostra propera licitació',
      /** Título del formulario (solo contacto, se guarda como `aviso`). */
      message: 'Déjanos tu contacto',
      submit: 'Enviar',
      success: {
        title: 'Recibido.',
        text: 'Te contactamos para hablar de tu próxima licitación.',
      },
    },
  },
  priceNote: '350 € + IVA por licitación. Un 1 % solo si ganáis.',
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
          '700–3.000 €',
          'Barato',
          '350 € + IVA. Un 1 % solo si ganáis',
        ],
      },
      { label: 'Conoce el pliego', cells: ['Sí', 'Sí', 'No', 'Sí'] },
      { label: 'Revisión experta', cells: ['Tú', 'Sí', 'No', 'Sí'] },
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
  /** Cuadro del precio: la parte variable (1 %) y cuándo se factura. */
  priceSuccess: {
    text: 'Y un 1 % del importe de adjudicación (sin IVA) solo si ganáis, con un máximo de 3.000 € + IVA. Si no ganáis, no pagáis nada más.',
    note: 'El 1 % se factura al formalizar el contrato. Si la licitación queda desierta o se anula, no hay 1 %.',
  },
  /** Reparto del trabajo (cerca de la escena de los sobres). */
  split: {
    ours: {
      title: 'Lo que hacemos',
      items: [
        'Leer el pliego',
        'Preparar el sobre A',
        'Redactar la memoria técnica del sobre B',
        'Comprobar requisitos y plazos',
        'Revisión experta',
      ],
    },
    yours: {
      title: 'Lo que pones tú',
      items: [
        'Tus referencias y certificados',
        'El precio final del sobre C',
        'La decisión de presentar',
      ],
    },
    note: 'Por eso el sobre C aparece como «Pendiente de tu cifra»: el precio de tu oferta lo decides tú.',
  },
  faq: {
    title: 'Preguntas frecuentes',
    onTime: {
      question: '¿Llegáis a tiempo?',
      answer:
        'Aceptamos licitaciones con al menos 8 días hábiles hasta el cierre. Si cierra antes, te lo decimos al momento.',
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
    percent: {
      question: '¿Por qué un 1 % si ganamos?',
      answer:
        'Porque solo pagáis más cuando el contrato ya es vuestro. Una consultora cobra lo mismo ganéis o no.',
    },
    oneClient: {
      question: '¿Preparáis la misma licitación para mis competidores?',
      answer: 'No. Solo trabajamos para un cliente por licitación, siempre.',
    },
    confidential: {
      question: '¿Es confidencial mi información?',
      answer: 'Sí. Nunca compartimos tu documentación con otras empresas.',
    },
    how: {
      question: '¿Cómo lo pido?',
      answer:
        'Rellenas el formulario con la licitación (enlace o número de expediente) y un teléfono o un email. Te contactamos en menos de 24 h laborables para revisar el pliego y confirmarte plazo y precio. No hay pago online.',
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
    tender: {
      label: 'Licitación',
      placeholder: 'Enlace o número de expediente',
      invalid: 'Indica la licitación.',
    },
    contact: {
      label: 'Teléfono o email',
      placeholder: '600 000 000 o tu@empresa.com',
      invalid: 'Revisa tu teléfono o email.',
    },
    /** Aviso informativo bajo el botón (sin casilla). Base: medidas precontractuales (art. 6.1.b RGPD). */
    privacy: {
      before:
        'Al enviar, tratamos tus datos para responder a esta solicitud. Más información en la ',
      link: 'política de privacidad',
      after: '.',
    },
    submit: 'Enviar solicitud',
    note: 'Sin pago online.',
    sending: 'Enviando…',
    close: 'Cerrar',
    success: {
      title: 'Recibido.',
      text: 'Te contactamos en menos de 24 h laborables para revisar el pliego y confirmarte plazo y precio.',
    },
    /** Licitación que cierra pronto o ya cerrada (páginas de outreach): solo el contacto. */
    notice: {
      submit: 'Avísame',
      success: { title: 'Anotado.', text: 'Te avisamos de la siguiente licitación.' },
    },
    error: 'Algo ha fallado. Inténtalo de nuevo o escríbenos a {email}.',
  },
  footer: {
    tagline: 'Ofertas de licitación con IA y revisión experta',
    links: { legal: 'Aviso legal', privacy: 'Privacidad', contact: 'Contacto' },
  },
} as const
