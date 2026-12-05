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
    hero: { ...v.hero, priceNote: c.priceNote },
    hook: c.hook,
    problem: {
      headline: c.problem.headline,
      items: c.problem.items.map((i) => ({ ...i })),
      source: c.problem.source,
    },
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
      cta: v.hero.cta,
    },
    faq: {
      title: c.faq.title,
      items: [
        c.faq.onTime,
        c.faq.whatToSend,
        v.faqWhatYouGet,
        c.faq.why,
        ...v.faqExtra,
        c.faq.exclusivity,
        c.faq.confidential,
        c.faq.how,
      ],
    },
    finalCta: { ...c.finalCta, cta: v.hero.cta },
    form: {
      ...c.form,
      phone: { ...c.form.phone },
      tenderUrl: { ...c.form.tenderUrl },
      nextTender: {
        label: c.form.nextTender.label,
        options: c.form.nextTender.options.map((o) => ({ ...o })),
      },
    },
    footer: c.footer,
  }
}
