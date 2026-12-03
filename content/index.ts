import { common } from './common'
import type { LandingContent, Scope, VariantId } from './types'
import { memoria } from './variants/memoria'
import { oferta } from './variants/oferta'

const variants = { memoria, oferta } as const

/** `/` (organico) sirve la versión B. */
export function scopeOf(variant: VariantId): Scope {
  return variant === 'memoria' ? 'memoria' : 'oferta'
}

/** Compone la landing: bloques comunes + lo propio de la variante. */
export function getLanding(variant: VariantId): LandingContent {
  const scope = scopeOf(variant)
  const v = variants[scope]
  const c = common

  return {
    scope,
    meta: v.meta,
    eyebrow: c.eyebrow,
    hero: { ...v.hero, cta: c.cta, priceNote: c.priceNote },
    hook: c.hook,
    problem: { headline: c.problem.headline, items: [...c.problem.items] },
    comparison: {
      headline: c.comparison.headline,
      columns: [...c.comparison.columns],
      rows: c.comparison.rows.map((r) => ({ label: r.label, cells: [...r.cells] })),
    },
    proposal: { headline: c.proposalHeadline, items: v.proposalItems },
    how: {
      title: c.how.title,
      steps: [
        c.how.step1,
        { title: c.how.step2Title, text: v.howStep2Text },
        c.how.step3,
      ],
    },
    price: {
      amount: '350 € + IVA',
      unit: 'por licitación',
      includes: v.priceIncludes,
      optional: c.priceOptional,
      cta: c.cta,
    },
    faq: {
      title: c.faq.title,
      items: [
        v.faqWhatYouGet,
        c.faq.why,
        ...v.faqExtra,
        c.faq.exclusivity,
        c.faq.confidential,
        c.faq.when,
      ],
    },
    finalCta: { ...c.finalCta, cta: c.cta },
    form: {
      ...c.form,
      sector: { label: c.form.sector.label, options: [...c.form.sector.options] },
    },
    footer: c.footer,
  }
}
