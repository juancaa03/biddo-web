import type { Headline, Scope } from './types'

/**
 * Escena de 4 actos. Todo es ILUSTRATIVO y GENÉRICO: una licitación ficticia
 * ("Mantenimiento de zonas verdes", expediente 000/2026). No nombrar nunca organismos,
 * ayuntamientos, empresas ni expedientes reales: el mockup no debe poder confundirse con un caso real.
 *
 * Las líneas del documento llevan saltos fijos (el documento es un "artboard" de
 * tamaño fijo que se escala) y admiten ==rotulador== en la memoria.
 */

export type SceneAct = {
  /** Nombre corto del paso (indicador fijo y resumen). */
  step: string
  headline: Headline
}

export type SceneData = {
  scope: Scope
  eyebrow: string
  summaryEyebrow: string
  /** Control de reproducción y acceso desde el resumen. */
  controls: { pause: string; play: string; replay: string; watch: string }
  acts: SceneAct[]
  pliego: {
    header: string
    title: string
    subtitle: string
    section: string
    intro: string[]
    /** Criterios que la IA resalta (acto 1). */
    criteria: string[][]
    economic: string
    section2: string
    closing: string[]
    reading: string
    detected: string
  }
  memoria: {
    header: string
    title: string
    sections: { heading: string; lines: string[] }[]
    note: { label: string; text: string }
  }
  envelopes: {
    cards: { id: 'A' | 'B' | 'C'; label: string; status: 'closed' | 'pending' }[]
    closed: string
    pending: string
    field: { label: string; value: string }
    cursorTag: string
  }
  /** Sobres del hero (sin contenido detallado: eso lo cuenta la escena). */
  hero: { envelopes: ('A' | 'B' | 'C')[]; stamp: string; envelopeLabel: string }
}

const common = {
  eyebrow: 'Cómo funciona',
  summaryEyebrow: 'En resumen',
  controls: {
    pause: 'Pausa',
    play: 'Reproducir',
    replay: 'Ver de nuevo',
    watch: 'Ver paso',
  },
  pliego: {
    header: 'Expediente 000/2026 · Contrato de servicios',
    title: 'Mantenimiento de zonas verdes',
    subtitle: 'Pliego de cláusulas administrativas particulares',
    section: '7. Criterios de adjudicación',
    intro: [
      'Las ofertas se valorarán conforme a los siguientes',
      'criterios, hasta un máximo de 100 puntos.',
    ],
    criteria: [
      [
        'a) Plan de mantenimiento y calendario de',
        'actuaciones del servicio: hasta 15 puntos.',
      ],
      ['b) Medios humanos y maquinaria adscritos al', 'servicio: hasta 10 puntos.'],
      ['c) Plan de gestión de residuos vegetales:', 'hasta 5 puntos.'],
    ],
    economic: 'd) Oferta económica: hasta 70 puntos.',
    section2: '8. Presentación de ofertas',
    closing: [
      'La documentación se presentará en tres sobres',
      'independientes: A, B y C.',
    ],
    reading: 'Leyendo el pliego…',
    detected: '3 criterios detectados',
  },
  memoria: {
    header: 'Memoria técnica · Exp. 000/2026',
    title: 'Mantenimiento de zonas verdes',
    sections: [
      {
        heading: '1. Plan de mantenimiento',
        lines: [
          'Organizamos el servicio por zonas, con visitas',
          'programadas según la estacionalidad de cada',
          'especie. El ==calendario de siegas, podas y riegos==',
          'se entrega al Ayuntamiento antes del inicio y se',
          'revisa cada trimestre.',
        ],
      },
      {
        heading: '2. Control de calidad',
        lines: [
          'Cada intervención queda registrada con parte de',
          '==trabajo y fotografía==, de modo que el Ayuntamiento',
          'puede verificar el cumplimiento en cualquier',
          'momento y sin necesidad de desplazarse.',
        ],
      },
      {
        heading: '3. Medios y maquinaria',
        lines: [
          'Adscribimos un equipo estable de jardinería y la',
          'maquinaria necesaria para cada zona, con',
          'sustitución inmediata ante cualquier avería.',
        ],
      },
    ],
    note: { label: 'Revisado', text: 'Encaja con el criterio a) del pliego.' },
  },
  envelopesCommon: {
    closed: 'Revisado',
    pending: 'Pendiente de tu cifra',
    cursorTag: 'Tu toque final',
  },
  hero: { stamp: 'Revisado', envelopeLabel: 'Sobre' },
} as const

/** Titulares de los actos (aprobados por Juanca, 3/12). */
function acts(scope: Scope): SceneAct[] {
  const memoria = scope === 'memoria'
  return [
    {
      step: 'Pliego',
      headline: { lead: 'Llega el pliego.', accent: 'Detectamos lo que ==puntúa==.' },
    },
    {
      step: memoria ? 'Memoria' : 'Oferta',
      headline: {
        lead: memoria ? 'Escribimos tu memoria.' : 'Escribimos tu oferta.',
        accent: 'A medida de ==cada criterio==.',
      },
    },
    {
      step: 'Revisión',
      headline: {
        lead: 'Una persona la revisa.',
        accent: 'Antes de que ==llegue a ti==.',
      },
    },
    {
      step: 'Toque final',
      headline: {
        lead: memoria ? 'Tu memoria, preparada.' : 'Tres sobres, preparados.',
        accent: 'Tú, el ==toque final==.',
      },
    },
  ]
}

export function getScene(scope: Scope): SceneData {
  const e = common.envelopesCommon
  const memoriaOnly = scope === 'memoria'
  return {
    scope,
    eyebrow: common.eyebrow,
    summaryEyebrow: common.summaryEyebrow,
    controls: common.controls,
    acts: acts(scope),
    pliego: {
      ...common.pliego,
      criteria: common.pliego.criteria.map((c) => [...c]),
      intro: [...common.pliego.intro],
      closing: [...common.pliego.closing],
    },
    memoria: {
      ...common.memoria,
      sections: common.memoria.sections.map((s) => ({
        heading: s.heading,
        lines: [...s.lines],
      })),
      note: common.memoria.note,
    },
    envelopes: {
      cards: memoriaOnly
        ? [{ id: 'B', label: 'Sobre B · Memoria técnica', status: 'closed' }]
        : [
            {
              id: 'A',
              label: 'Sobre A · Documentación administrativa',
              status: 'closed',
            },
            { id: 'B', label: 'Sobre B · Memoria técnica', status: 'closed' },
            { id: 'C', label: 'Sobre C · Oferta económica', status: 'pending' },
          ],
      closed: e.closed,
      pending: e.pending,
      field: memoriaOnly
        ? { label: 'Datos de tu empresa', value: 'Tus medios y referencias' }
        : { label: 'Oferta económica · tu cifra', value: '186.400,00 €' },
      cursorTag: e.cursorTag,
    },
    hero: {
      envelopes: memoriaOnly ? ['B'] : ['A', 'B', 'C'],
      ...common.hero,
    },
  }
}
